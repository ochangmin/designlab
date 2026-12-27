import { describe, expect, it } from 'vitest';

import type { AssetStore } from '../src/application/assetStore.js';
import {
  describeMigration,
  firstFailure,
  migrateLocalProjects,
  pendingMigration,
  type MigrationPorts,
  type MigrationReport,
} from '../src/application/migrateProjects.js';
import type { ProjectStore, ProjectSummary } from '../src/application/projectStore.js';
import {
  collectImageSources,
  encodeDataUrl,
  type AssetBytes,
  type AssetKey,
} from '../src/domain/assetRefs.js';
import type { Design, DesignId, Page } from '../src/domain/document.js';
import { SCHEMA_VERSION } from '../src/domain/document.js';
import { createImage } from '../src/domain/elements.js';
import type { StudioError } from '../src/domain/errors.js';
import { err, ok, type Result } from '../src/domain/result.js';

const KEY: AssetKey = `${'a'.repeat(64)}.png`;
const BLOB_URL = `blob:test/${KEY}`;
const PHOTO: AssetBytes = { mediaType: 'image/png', bytes: Uint8Array.from([9, 8, 7, 6]) };

const designOf = (id: DesignId, name: string, src: string): Design => {
  const page: Page = {
    id: `${id}-pg`,
    name: 'p',
    background: { kind: 'solid', color: '#fff' },
    transition: 'fade',
    elements: [createImage(src, { x: 0, y: 0, width: 10, height: 10 })],
  };
  return {
    id,
    schemaVersion: SCHEMA_VERSION,
    name,
    width: 100,
    height: 100,
    pages: [page],
    palette: [],
    createdAt: 0,
    updatedAt: 0,
  };
};

const summaryOf = (design: Design): ProjectSummary => ({
  id: design.id,
  name: design.name,
  width: design.width,
  height: design.height,
  pageCount: design.pages.length,
  updatedAt: design.updatedAt,
});

interface FakeProjects extends ProjectStore {
  readonly saved: readonly Design[];
  readonly removed: readonly DesignId[];
}

const fakeProjects = (
  kind: 'local' | 'remote',
  held: readonly Design[] = [],
  options: { readonly listFails?: StudioError; readonly saveFails?: ReadonlySet<DesignId> } = {},
): FakeProjects => {
  const byId = new Map(held.map((design) => [design.id, design]));
  const saved: Design[] = [];
  const removed: DesignId[] = [];

  return {
    kind,
    saved,
    removed,
    list: (): Promise<Result<readonly ProjectSummary[], StudioError>> =>
      Promise.resolve(
        options.listFails ? err(options.listFails) : ok([...byId.values()].map(summaryOf)),
      ),
    load: (id: DesignId): Promise<Result<Design, StudioError>> => {
      const design = byId.get(id);
      return Promise.resolve(
        design === undefined ? err({ kind: 'document-not-found', designId: id }) : ok(design),
      );
    },
    save: (design: Design): Promise<Result<void, StudioError>> => {
      if (options.saveFails?.has(design.id) === true) {
        return Promise.resolve(err({ kind: 'remote-unavailable', detail: '연결 끊김' }));
      }
      saved.push(design);
      byId.set(design.id, design);
      return Promise.resolve(ok(undefined));
    },
    remove: (id: DesignId): Promise<Result<void, StudioError>> => {
      removed.push(id);
      byId.delete(id);
      return Promise.resolve(ok(undefined));
    },
  };
};

/** Knows the one blob URL a hydrated design would be holding. */
const fakeAssets: AssetStore = {
  kind: 'local',
  keep: () => Promise.resolve(err({ kind: 'storage-unavailable', detail: '쓰기 없음' })),
  keyOfSource: (src: string): AssetKey | null => (src === BLOB_URL ? KEY : null),
  source: () => Promise.resolve(ok(BLOB_URL)),
  bytes: (key: AssetKey): Promise<Result<AssetBytes, StudioError>> =>
    Promise.resolve(key === KEY ? ok(PHOTO) : err({ kind: 'asset-missing', assetKey: key })),
};

const portsOf = (from: ProjectStore, to: ProjectStore): MigrationPorts => ({
  from,
  to,
  fromAssets: fakeAssets,
});

describe('what is waiting to move', () => {
  it('offers only what the account does not already hold', async () => {
    const stays = designOf('kept', '이미 올린 것', BLOB_URL);
    const goes = designOf('new', '아직 여기만', BLOB_URL);
    const result = await pendingMigration(
      portsOf(fakeProjects('local', [stays, goes]), fakeProjects('remote', [stays])),
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.map((summary) => summary.id)).toEqual(['new']);
  });

  it('does not ask the server when there is nothing here', async () => {
    const remote = fakeProjects('remote', [], { listFails: { kind: 'remote-unavailable', detail: '물어보면 안 됨' } });
    const result = await pendingMigration(portsOf(fakeProjects('local'), remote));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual([]);
  });

  it('reports a server it could not reach rather than offering to move everything again', async () => {
    const result = await pendingMigration(
      portsOf(
        fakeProjects('local', [designOf('one', '하나', BLOB_URL)]),
        fakeProjects('remote', [], { listFails: { kind: 'remote-unavailable', detail: '연결 끊김' } }),
      ),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('remote-unavailable');
  });
});

describe('moving the work', () => {
  it('sends the images with it, not an address from this tab', async () => {
    // The whole reason this is not load-then-save: a blob URL the local store
    // minted means nothing to the server or to any other browser.
    const design = designOf('one', '사진 한 장', BLOB_URL);
    const local = fakeProjects('local', [design]);
    const remote = fakeProjects('remote');

    const report = await migrateLocalProjects([summaryOf(design)], portsOf(local, remote));
    expect(report.failed).toEqual([]);
    expect(report.moved.map((summary) => summary.id)).toEqual(['one']);

    const arrived = remote.saved[0];
    expect(arrived?.id).toBe('one');
    expect(collectImageSources(arrived as Design)).toEqual([encodeDataUrl(PHOTO)]);
  });

  it('leaves the originals where they are', async () => {
    const design = designOf('one', '하나', BLOB_URL);
    const local = fakeProjects('local', [design]);
    await migrateLocalProjects([summaryOf(design)], portsOf(local, fakeProjects('remote')));
    expect(local.removed).toEqual([]);
  });

  it('keeps going past one that fails, and names it', async () => {
    const first = designOf('one', '하나', BLOB_URL);
    const broken = designOf('two', '둘', BLOB_URL);
    const third = designOf('three', '셋', BLOB_URL);
    const remote = fakeProjects('remote', [], { saveFails: new Set(['two']) });

    const report = await migrateLocalProjects(
      [first, broken, third].map(summaryOf),
      portsOf(fakeProjects('local', [first, broken, third]), remote),
    );

    expect(report.moved.map((summary) => summary.id)).toEqual(['one', 'three']);
    expect(report.failed.map((failure) => failure.summary.name)).toEqual(['둘']);
    expect(firstFailure(report)?.kind).toBe('remote-unavailable');
    expect(remote.saved).toHaveLength(2);
  });

  it('reports a design the local store cannot read', async () => {
    const missing: ProjectSummary = {
      id: 'gone',
      name: '사라진 것',
      width: 1,
      height: 1,
      pageCount: 1,
      updatedAt: 0,
    };
    const report = await migrateLocalProjects([missing], portsOf(fakeProjects('local'), fakeProjects('remote')));
    expect(report.moved).toEqual([]);
    expect(report.failed[0]?.error.kind).toBe('document-not-found');
  });

  it('does nothing, and says nothing went wrong, for an empty list', async () => {
    const remote = fakeProjects('remote');
    const report = await migrateLocalProjects([], portsOf(fakeProjects('local'), remote));
    expect(report).toEqual({ moved: [], failed: [] });
    expect(remote.saved).toEqual([]);
  });
});

describe('what the screen is told', () => {
  const summary = summaryOf(designOf('one', '포스터', BLOB_URL));

  it('says how many arrived, and that the originals are still here', () => {
    const report: MigrationReport = { moved: [summary, summary], failed: [] };
    expect(describeMigration(report)).toContain('2개');
    expect(describeMigration(report)).toContain('원본은 그대로');
  });

  it('names what did not make it', () => {
    const report: MigrationReport = {
      moved: [],
      failed: [{ summary, error: { kind: 'remote-unavailable', detail: '연결 끊김' } }],
    };
    expect(describeMigration(report)).toContain('포스터');
    expect(firstFailure(report)?.kind).toBe('remote-unavailable');
  });

  it('counts both sides when only some arrived', () => {
    const report: MigrationReport = {
      moved: [summary],
      failed: [{ summary, error: { kind: 'remote-unavailable', detail: '연결 끊김' } }],
    };
    const line = describeMigration(report);
    expect(line).toContain('1개를 가져왔고');
    expect(line).toContain('1개는 실패');
  });

  it('has no failure to report when nothing failed', () => {
    expect(firstFailure({ moved: [], failed: [] })).toBeNull();
  });
});
