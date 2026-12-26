import { describe, expect, it } from 'vitest';

import type { AssetShelf, ShelvedAsset } from '../src/application/assetStore.js';
import {
  describeSweep,
  findOrphans,
  GRACE_MS,
  removeOrphans,
  type DocumentSource,
  type SweepPorts,
} from '../src/application/assetSweep.js';
import { assetRef } from '../src/domain/assetRefs.js';
import type { Design } from '../src/domain/document.js';
import { SCHEMA_VERSION } from '../src/domain/document.js';
import { createImage } from '../src/domain/elements.js';
import { createPage } from '../src/domain/mutations.js';
import type { StudioError } from '../src/domain/errors.js';
import { err, ok, type Result } from '../src/domain/result.js';

const NOW = 1_700_000_000_000;
const key = (letter: string): string => letter.repeat(64) + '.png';
const rect = { x: 0, y: 0, width: 10, height: 10 };

const designNamed = (id: string, name: string, sources: readonly string[]): Design => ({
  id,
  schemaVersion: SCHEMA_VERSION,
  name,
  width: 100,
  height: 100,
  pages: [{ ...createPage('1', { kind: 'solid', color: '#fff' }), elements: sources.map((src) => createImage(src, rect)) }],
  palette: [],
  createdAt: 0,
  updatedAt: 0,
});

const fakeDocuments =
  (held: readonly Design[], fails?: StudioError): DocumentSource =>
  async (): Promise<Result<readonly Design[], StudioError>> =>
    fails ? err(fails) : ok(held);

const fakeShelf = (
  held: readonly ShelvedAsset[],
  options: { readonly listFails?: StudioError; readonly removeFails?: StudioError } = {},
): { shelf: AssetShelf; readonly removed: string[] } => {
  const removed: string[] = [];
  return {
    removed,
    shelf: {
      kind: 'local',
      list: async () => (options.listFails ? err(options.listFails) : ok(held)),
      remove: async (keys) => {
        if (options.removeFails) return err(options.removeFails);
        removed.push(...keys);
        return ok(keys.length);
      },
    },
  };
};

const shelved = (which: string, bytes = 1000, storedAt: number | null = NOW - GRACE_MS * 2): ShelvedAsset => ({
  key: key(which),
  bytes,
  storedAt,
});

describe('finding images nothing refers to', () => {
  it('keeps what a design points at and offers the rest', async () => {
    const { shelf } = fakeShelf([shelved('a'), shelved('b', 2048)]);
    const ports: SweepPorts = { documents: fakeDocuments([designNamed('d1', '포스터', [assetRef(key('a'))])]), shelf };

    const report = await findOrphans(ports, NOW);
    expect(report.ok).toBe(true);
    if (!report.ok) return;
    expect(report.value.kept).toBe(1);
    expect(report.value.orphans.map((asset) => asset.key)).toEqual([key('b')]);
    expect(report.value.bytes).toBe(2048);
    expect(report.value.totalBytes).toBe(3048);
  });

  it('keeps a photograph two designs share', async () => {
    // The key is a content address, so one object stands behind both. Deleting
    // either design must leave it alone while the other still shows it.
    const { shelf } = fakeShelf([shelved('a')]);
    const ports: SweepPorts = {
      documents: fakeDocuments([
        designNamed('d1', '하나', [assetRef(key('a'))]),
        designNamed('d2', '둘', [assetRef(key('a'))]),
      ]),
      shelf,
    };

    const report = await findOrphans(ports, NOW);
    expect(report.ok && report.value.orphans).toEqual([]);
    expect(report.ok && report.value.kept).toBe(1);
  });

  it('calls everything unreferenced when no design holds an image', async () => {
    const { shelf } = fakeShelf([shelved('a'), shelved('b')]);
    const ports: SweepPorts = { documents: fakeDocuments([designNamed('d1', '빈 것', [])]), shelf };

    const report = await findOrphans(ports, NOW);
    expect(report.ok && report.value.orphans.length).toBe(2);
  });

  it('has nothing to say about an empty store', async () => {
    const { shelf } = fakeShelf([]);
    const report = await findOrphans({ documents: fakeDocuments([]), shelf }, NOW);
    expect(report.ok && report.value.orphans).toEqual([]);
    expect(report.ok && report.value.totalBytes).toBe(0);
  });
});

describe('an uncertain answer deletes nothing', () => {
  it('stops when the design list does not come back', async () => {
    const { shelf, removed } = fakeShelf([shelved('a')]);
    const ports: SweepPorts = {
      documents: fakeDocuments([], { kind: 'remote-unavailable', detail: '연결 실패' }),
      shelf,
    };

    const report = await findOrphans(ports, NOW);
    expect(report.ok).toBe(false);
    if (report.ok) return;
    expect(report.error.kind).toBe('remote-unavailable');
    expect(removed).toEqual([]);
  });

  it('stops when a document will not parse', async () => {
    // That document's images would be invisible to the count, and invisible is
    // indistinguishable from unreferenced, so the source refuses to answer at
    // all rather than answering with one design missing.
    const { shelf, removed } = fakeShelf([shelved('a')]);
    const ports: SweepPorts = {
      documents: fakeDocuments([], { kind: 'document-malformed', at: 'pages[0]', detail: '깨진 JSON' }),
      shelf,
    };

    const report = await findOrphans(ports, NOW);
    expect(report.ok).toBe(false);
    if (report.ok) return;
    expect(report.error.kind).toBe('document-malformed');
    expect(removed).toEqual([]);
  });

  it('refuses a document whose references have already been resolved', async () => {
    // A hydrated document carries blob URLs where its references were. Its
    // keys cannot be seen from here, so sweeping on it would call the whole
    // store unreferenced — the one mistake that would delete everything.
    const { shelf } = fakeShelf([shelved('a')]);
    const ports: SweepPorts = {
      documents: fakeDocuments([designNamed('d1', '열려 있는 디자인', ['blob:http://localhost/abc'])]),
      shelf,
    };

    const report = await findOrphans(ports, NOW);
    expect(report.ok).toBe(false);
    if (report.ok) return;
    expect(report.error.kind).toBe('sweep-unsafe');
    if (report.error.kind === 'sweep-unsafe') expect(report.error.reason).toContain('열려 있는 디자인');
  });

  it('stops when the store will not list what it holds', async () => {
    const { shelf } = fakeShelf([], { listFails: { kind: 'storage-unavailable', detail: '응답 없음' } });
    const report = await findOrphans({ documents: fakeDocuments([]), shelf }, NOW);
    expect(report.ok).toBe(false);
    if (report.ok) return;
    expect(report.error.kind).toBe('storage-unavailable');
  });
});

describe('the grace period', () => {
  it('leaves an image filed in the last day alone', async () => {
    const { shelf } = fakeShelf([shelved('a', 1000, NOW - 60_000)]);
    const report = await findOrphans({ documents: fakeDocuments([]), shelf }, NOW);
    expect(report.ok).toBe(true);
    if (!report.ok) return;
    expect(report.value.orphans).toEqual([]);
    expect(report.value.tooRecent).toBe(1);
    expect(report.value.bytes).toBe(0);
  });

  it('takes one filed a day and a moment ago', async () => {
    const { shelf } = fakeShelf([shelved('a', 1000, NOW - GRACE_MS - 1)]);
    const report = await findOrphans({ documents: fakeDocuments([]), shelf }, NOW);
    expect(report.ok && report.value.orphans.length).toBe(1);
  });

  it('treats a record with no date as old enough', async () => {
    // Only a version that predates this sweep wrote records without one.
    const { shelf } = fakeShelf([shelved('a', 1000, null)]);
    const report = await findOrphans({ documents: fakeDocuments([]), shelf }, NOW);
    expect(report.ok && report.value.orphans.length).toBe(1);
  });
});

describe('taking them', () => {
  it('removes exactly what the report named', async () => {
    const { shelf, removed } = fakeShelf([shelved('a'), shelved('b'), shelved('c')]);
    const ports: SweepPorts = { documents: fakeDocuments([designNamed('d1', '포스터', [assetRef(key('b'))])]), shelf };

    const report = await findOrphans(ports, NOW);
    expect(report.ok).toBe(true);
    if (!report.ok) return;

    const taken = await removeOrphans(report.value, ports);
    expect(taken.ok && taken.value).toBe(2);
    expect(removed.sort()).toEqual([key('a'), key('c')].sort());
    expect(removed).not.toContain(key('b'));
  });

  it('passes a refusal along rather than reporting a reclaim', async () => {
    const { shelf } = fakeShelf([shelved('a')], {
      removeFails: { kind: 'permission-denied', action: '이미지 삭제' },
    });
    const ports: SweepPorts = { documents: fakeDocuments([]), shelf };
    const report = await findOrphans(ports, NOW);
    expect(report.ok).toBe(true);
    if (!report.ok) return;

    const taken = await removeOrphans(report.value, ports);
    expect(taken.ok).toBe(false);
  });

  it('asks the store for nothing when there is nothing to take', async () => {
    const { shelf, removed } = fakeShelf([shelved('a')]);
    const ports: SweepPorts = { documents: fakeDocuments([designNamed('d1', 'p', [assetRef(key('a'))])]), shelf };
    const report = await findOrphans(ports, NOW);
    expect(report.ok).toBe(true);
    if (!report.ok) return;

    const taken = await removeOrphans(report.value, ports);
    expect(taken.ok && taken.value).toBe(0);
    expect(removed).toEqual([]);
  });
});

describe('what it says', () => {
  it('names the count when there is something to take', () => {
    expect(describeSweep({ kept: 1, orphans: [shelved('a')], tooRecent: 0, bytes: 1000, totalBytes: 2000 })).toContain(
      '1개',
    );
  });

  it('explains a held-back image rather than saying there is nothing', () => {
    expect(describeSweep({ kept: 0, orphans: [], tooRecent: 2, bytes: 0, totalBytes: 2000 })).toContain('최근');
  });

  it('says plainly when there is nothing at all', () => {
    expect(describeSweep({ kept: 3, orphans: [], tooRecent: 0, bytes: 0, totalBytes: 9 })).toBe(
      '쓰지 않는 이미지가 없습니다.',
    );
  });
});
