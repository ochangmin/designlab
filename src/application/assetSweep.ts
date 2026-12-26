/**
 * Reclaiming image bytes that nothing refers to any more.
 *
 * A key is a content address, so the same photograph in three designs is one
 * object: deleting a design cannot mean deleting its images, because another
 * design may be standing on them. Counting references per design would drift —
 * one missed decrement and a picture disappears from a document that still
 * shows it. So this is a sweep instead: read every document the person has,
 * take the union of the keys they name, and whatever the store holds beyond
 * that union is unreferenced.
 *
 * The whole design is built around one rule: **an uncertain answer deletes
 * nothing.** Every failure on the way to the live set — a read that did not
 * come back, a document that would not parse, a store that would not answer —
 * stops the sweep with that reason rather than producing a shorter live set,
 * because a shorter live set is exactly what turns a reclaim into data loss.
 *
 * The same rule decides where the documents come from. Neither side asks the
 * convenience that lists designs for a screen: the browser's index may be
 * empty while its documents are not (`readIndex` treats a corrupt one as
 * empty on purpose), and a plain server select is silently capped. Both of
 * those answer "fewer designs than there are" without an error, which is the
 * one answer this must never act on. So each side enumerates the documents
 * themselves — `storedDesigns` scans the design keys, `allRemoteDocuments`
 * pages until a page comes back short.
 */

import { collectAssetKeys, collectImageSources, type AssetKey } from '../domain/assetRefs.js';
import type { StudioError } from '../domain/errors.js';
import { err, ok, type Result } from '../domain/result.js';
import type { Design } from '../domain/document.js';
import { indexedDbShelf } from './assetDb.js';
import { storedDesigns } from './projectRepository.js';
import { allRemoteDocuments } from './supabase/designAdapter.js';
import { supabaseShelf } from './supabase/assetAdapter.js';
import type { AssetShelf, ShelvedAsset } from './assetStore.js';

/**
 * How recently an object may have been filed and still be left alone.
 *
 * An image uploaded into an open editor is referenced by a saved document
 * within a second, because autosave runs on the document. This is for when
 * that does not happen — a save that is failing, a tab that has been open
 * since yesterday — where the object is real work that no document mentions
 * yet. A day is generous on purpose: nothing is lost by sweeping later.
 */
export const GRACE_MS = 24 * 60 * 60 * 1000;

/**
 * Every document the person has, **as stored**: references intact, none
 * missing. A source that cannot promise both must fail instead of answering.
 */
export type DocumentSource = () => Promise<Result<readonly Design[], StudioError>>;

export interface SweepPorts {
  readonly documents: DocumentSource;
  readonly shelf: AssetShelf;
}

export interface SweepReport {
  /** Objects some document still refers to. */
  readonly kept: number;
  /** Objects nothing refers to and that are old enough to take. */
  readonly orphans: readonly ShelvedAsset[];
  /** Unreferenced, but filed too recently to be sure they are finished with. */
  readonly tooRecent: number;
  /** What taking the orphans would free. */
  readonly bytes: number;
  /** What the store holds in total, referenced or not. */
  readonly totalBytes: number;
}

const BROWSER: SweepPorts = {
  documents: async () => storedDesigns(),
  shelf: indexedDbShelf,
};

const ACCOUNT: SweepPorts = {
  documents: allRemoteDocuments,
  shelf: supabaseShelf,
};

/**
 * One owner of the choice, and it has to agree with `chooseProjectStore`:
 * sweeping the browser's store against the account's documents would call
 * every local object unreferenced.
 */
export const chooseSweepPorts = (usesRemoteStorage: boolean): SweepPorts =>
  usesRemoteStorage ? ACCOUNT : BROWSER;

/**
 * Which objects nothing refers to.
 *
 * Reads every document before it looks at the store, so that a document it
 * could not read stops the sweep rather than silently shrinking the live set.
 */
export const findOrphans = async (
  ports: SweepPorts,
  now: number = Date.now(),
): Promise<Result<SweepReport, StudioError>> => {
  const documents = await ports.documents();
  if (!documents.ok) return documents;

  const live = new Set<AssetKey>();
  for (const design of documents.value) {
    // A document that came back hydrated carries blob URLs rather than
    // references, and its keys cannot be seen from here. Sweeping on that
    // would call the whole store unreferenced, so it is refused outright.
    if (collectImageSources(design).some((src) => src.startsWith('blob:'))) {
      return err({
        kind: 'sweep-unsafe',
        reason: `"${design.name}"의 이미지 참조를 읽을 수 없습니다`,
      });
    }

    for (const key of collectAssetKeys(design)) live.add(key);
  }

  const shelved = await ports.shelf.list();
  if (!shelved.ok) return shelved;

  const orphans: ShelvedAsset[] = [];
  let kept = 0;
  let tooRecent = 0;
  let bytes = 0;
  let totalBytes = 0;

  for (const asset of shelved.value) {
    totalBytes += asset.bytes;
    if (live.has(asset.key)) {
      kept += 1;
      continue;
    }
    // An unknown date is treated as old: the only records without one were
    // written by a version that predates this sweep entirely.
    if (asset.storedAt !== null && now - asset.storedAt < GRACE_MS) {
      tooRecent += 1;
      continue;
    }
    orphans.push(asset);
    bytes += asset.bytes;
  }

  return ok({ kept, orphans, tooRecent, bytes, totalBytes });
};

/**
 * Take the objects a report named, and nothing else.
 *
 * The report is passed back in rather than recomputed so that what is deleted
 * is exactly what the person was shown and agreed to.
 */
export const removeOrphans = async (
  report: SweepReport,
  ports: SweepPorts,
): Promise<Result<number, StudioError>> =>
  ports.shelf.remove(report.orphans.map((asset) => asset.key));

export const describeSweep = (report: SweepReport): string => {
  if (report.orphans.length === 0) {
    return report.tooRecent > 0
      ? '지울 수 있는 이미지가 없습니다. 최근에 올린 이미지는 아직 건드리지 않습니다.'
      : '쓰지 않는 이미지가 없습니다.';
  }
  return `어느 디자인도 쓰지 않는 이미지 ${report.orphans.length}개가 있습니다.`;
};
