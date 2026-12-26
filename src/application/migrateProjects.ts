/**
 * Moving work made while signed out into an account.
 *
 * Signing in changes which store answers, but it does not carry anything
 * across: designs made before an account existed stay in this browser, and
 * until now the only way to bring them along was to export each one as a file
 * and open it again. This is that, done for the whole list.
 *
 * It is a copy, not a move. The originals stay in the browser so that a
 * failure halfway through loses nothing and the person can check what arrived
 * before parting with them. Ids are preserved and the remote save is an
 * upsert, so running this twice costs one request per design and changes
 * nothing the second time.
 *
 * The images are the reason this needs its own module rather than being
 * `load` followed by `save`. An open design holds blob URLs the *local* asset
 * store minted, and the remote store cannot make sense of those — saving one
 * would write an address that means nothing to anybody else. So each document
 * is inlined first, which puts the bytes back inside it, and the remote save
 * then files them in the member's own bucket.
 */

import { localAssets, type AssetStore } from './assetStore.js';
import { inlineDesignAssets } from './designAssets.js';
import { localStore, remoteStore, type ProjectStore, type ProjectSummary } from './projectStore.js';
import type { StudioError } from '../domain/errors.js';
import { ok, type Result } from '../domain/result.js';

export interface MigrationFailure {
  readonly summary: ProjectSummary;
  readonly error: StudioError;
}

export interface MigrationReport {
  readonly moved: readonly ProjectSummary[];
  readonly failed: readonly MigrationFailure[];
}

/** Which store the work comes from, which it goes to, and whose bytes they are. */
export interface MigrationPorts {
  readonly from: ProjectStore;
  readonly to: ProjectStore;
  readonly fromAssets: AssetStore;
}

const BROWSER_TO_ACCOUNT: MigrationPorts = {
  from: localStore,
  to: remoteStore,
  fromAssets: localAssets,
};

/**
 * The designs in this browser that the account does not already have.
 *
 * Both lists are read, because the interesting number is the difference: a
 * person who copied theirs across yesterday and kept the local originals
 * should not be asked again.
 */
export const pendingMigration = async (
  ports: MigrationPorts = BROWSER_TO_ACCOUNT,
): Promise<Result<readonly ProjectSummary[], StudioError>> => {
  const here = await ports.from.list();
  if (!here.ok) return here;
  // Nothing to move is the common case, and it costs the server nothing.
  if (here.value.length === 0) return ok([]);

  const there = await ports.to.list();
  if (!there.ok) return there;

  const known = new Set(there.value.map((summary) => summary.id));
  return ok(here.value.filter((summary) => !known.has(summary.id)));
};

const copyOne = async (
  summary: ProjectSummary,
  ports: MigrationPorts,
): Promise<Result<void, StudioError>> => {
  const opened = await ports.from.load(summary.id);
  if (!opened.ok) return opened;

  // Self-contained first: the bytes travel inside the document, so the saving
  // store has something to file rather than a blob URL from this tab.
  const portable = await inlineDesignAssets(opened.value, ports.fromAssets);
  if (!portable.ok) return portable;

  return ports.to.save(portable.value);
};

/**
 * Copy each design into the account, one at a time.
 *
 * Reported per design rather than as one verdict: moving five of seven and
 * naming the two that did not make it is worth more than "실패", and those two
 * are still safe in the browser.
 */
export const migrateLocalProjects = async (
  summaries: readonly ProjectSummary[],
  ports: MigrationPorts = BROWSER_TO_ACCOUNT,
): Promise<MigrationReport> => {
  const moved: ProjectSummary[] = [];
  const failed: MigrationFailure[] = [];

  for (const summary of summaries) {
    const outcome = await copyOne(summary, ports);
    if (outcome.ok) moved.push(summary);
    else failed.push({ summary, error: outcome.error });
  }

  return { moved, failed };
};

/** One line saying what happened, for the screen to show as it is. */
export const describeMigration = (report: MigrationReport): string => {
  if (report.failed.length === 0) {
    return `디자인 ${report.moved.length}개를 계정으로 가져왔습니다. 브라우저의 원본은 그대로 남아 있습니다.`;
  }
  const names = report.failed.map((failure) => failure.summary.name).join(', ');
  if (report.moved.length === 0) {
    return `가져오지 못했습니다: ${names}. 원본은 브라우저에 그대로 있습니다.`;
  }
  return `${report.moved.length}개를 가져왔고 ${report.failed.length}개는 실패했습니다: ${names}. 실패한 원본은 브라우저에 그대로 있습니다.`;
};

/** The first failure, so the screen can show one cause in full. */
export const firstFailure = (report: MigrationReport): StudioError | null =>
  report.failed[0]?.error ?? null;
