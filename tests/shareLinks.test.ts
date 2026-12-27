import { describe, expect, it } from 'vitest';

import { assetStoreOver, type AssetBackend, type AssetStore } from '../src/application/assetStore.js';
import {
  openSharedDesign,
  shareUrlFrom,
  sharedIdIn,
  withoutShareParam,
  type SharePorts,
  type Visibility,
} from '../src/application/shareLinks.js';
import { assetRef, encodeDataUrl, type AssetBytes, type AssetKey } from '../src/domain/assetRefs.js';
import { SCHEMA_VERSION, type Design, type DesignElement, type Page } from '../src/domain/document.js';
import { createImage } from '../src/domain/elements.js';
import type { StudioError } from '../src/domain/errors.js';
import { err, ok, type Result } from '../src/domain/result.js';

const KEY = 'a'.repeat(64) + '.png';
const BYTES: AssetBytes = { mediaType: 'image/png', bytes: new Uint8Array([1, 2, 3, 4]) };

const photo = (src: string): DesignElement => createImage(src, { x: 0, y: 0, width: 10, height: 10 });

const designWith = (elements: readonly DesignElement[]): Design => {
  const page: Page = {
    id: 'pg1',
    name: '페이지 1',
    background: { kind: 'solid', color: '#ffffff' },
    transition: 'fade',
    elements,
  };
  return {
    id: 'dsn_shared',
    schemaVersion: SCHEMA_VERSION,
    name: '공유된 디자인',
    width: 100,
    height: 100,
    pages: [page],
    palette: [],
    createdAt: 0,
    updatedAt: 0,
  };
};

/** A backend that holds one object, standing in for one member's folder. */
const folderOf = (owner: string): AssetBackend => ({
  kind: 'remote',
  put: async () => err<StudioError>({ kind: 'permission-denied', action: '테스트' }),
  get: async (key: AssetKey): Promise<Result<AssetBytes, StudioError>> =>
    owner === 'owner-1' && key === KEY ? ok(BYTES) : err({ kind: 'asset-missing', assetKey: key }),
});

interface FakeOptions {
  readonly held?: Design;
  readonly owner?: string;
  readonly visibility?: Visibility;
  readonly loadFails?: StudioError;
}

const fakeShares = (options: FakeOptions = {}): { ports: SharePorts; readonly calls: string[] } => {
  const calls: string[] = [];
  let visibility: Visibility = options.visibility ?? 'private';
  return {
    calls,
    ports: {
      visibilityOf: async () => ok(visibility),
      setVisibility: async (_id, next) => {
        calls.push(`set:${next}`);
        visibility = next;
        return ok(undefined);
      },
      loadShared: async (id) => {
        calls.push(`load:${id}`);
        if (options.loadFails) return err(options.loadFails);
        if (!options.held) return err({ kind: 'document-not-found', designId: id });
        return ok({ design: options.held, owner: options.owner ?? 'owner-1' });
      },
    },
  };
};

const assetsFor = (owner: string): AssetStore => assetStoreOver(folderOf(owner));

describe('the address of a share link', () => {
  it('hangs the id off the page it was opened from', () => {
    expect(shareUrlFrom('https://example.test', '/designlab/', 'dsn_a1')).toBe(
      'https://example.test/designlab/?share=dsn_a1',
    );
  });

  it('reads the id back out', () => {
    expect(sharedIdIn('?share=dsn_a1')).toBe('dsn_a1');
    expect(sharedIdIn('?utm=x&share=dsn_a1&other=2')).toBe('dsn_a1');
  });

  it('treats an unopenable link as no request at all', () => {
    // A mangled link should land on the home screen, not on an error about a
    // design that was never asked for.
    expect(sharedIdIn('')).toBeNull();
    expect(sharedIdIn('?share=')).toBeNull();
    expect(sharedIdIn('?share=../../etc/passwd')).toBeNull();
    expect(sharedIdIn(`?share=${'x'.repeat(80)}`)).toBeNull();
  });

  it('leaves the rest of the address alone when dropping the parameter', () => {
    expect(withoutShareParam('https://example.test/app/?share=dsn_a1&tab=2#top')).toBe(
      'https://example.test/app/?tab=2#top',
    );
    expect(withoutShareParam('https://example.test/app/?share=dsn_a1')).toBe('https://example.test/app/');
  });
});

describe('opening a published design', () => {
  it('puts the owner’s images back in place', async () => {
    const { ports } = fakeShares({ held: designWith([photo(assetRef(KEY))]) });
    const opened = await openSharedDesign('dsn_shared', ports, assetsFor);

    expect(opened.ok).toBe(true);
    if (!opened.ok) return;
    const element = opened.value.pages[0]?.elements[0];
    expect(element?.type).toBe('image');
    // Hydration mints a blob URL, exactly as it does for the owner's own edit.
    if (element?.type === 'image') expect(element.src.startsWith('blob:')).toBe(true);
  });

  it('reads the bytes from the folder the row names, not from a session', async () => {
    // The visitor has no account, so the owner on the row is the only thing
    // that can say where the images are.
    const { ports } = fakeShares({ held: designWith([photo(assetRef(KEY))]), owner: 'somebody-else' });
    const opened = await openSharedDesign('dsn_shared', ports, assetsFor);

    expect(opened.ok).toBe(true);
    if (!opened.ok) return;
    const element = opened.value.pages[0]?.elements[0];
    // That folder does not hold the object, so the reference is left standing
    // and the page draws a placeholder rather than failing to open at all.
    if (element?.type === 'image') expect(element.src).toBe(assetRef(KEY));
  });

  it('opens a design that has no images', async () => {
    const { ports } = fakeShares({ held: designWith([]) });
    const opened = await openSharedDesign('dsn_shared', ports, assetsFor);
    expect(opened.ok).toBe(true);
  });

  it('leaves bytes that are already inside the document alone', async () => {
    const inline = encodeDataUrl(BYTES);
    const { ports } = fakeShares({ held: designWith([photo(inline)]) });
    const opened = await openSharedDesign('dsn_shared', ports, assetsFor);

    expect(opened.ok).toBe(true);
    if (!opened.ok) return;
    const element = opened.value.pages[0]?.elements[0];
    if (element?.type === 'image') expect(element.src).toBe(inline);
  });

  it('reports a withdrawn or wrong link as nothing to open', async () => {
    const { ports, calls } = fakeShares();
    const opened = await openSharedDesign('dsn_gone', ports, assetsFor);

    expect(opened.ok).toBe(false);
    if (opened.ok) return;
    expect(opened.error.kind).toBe('document-not-found');
    expect(calls).toEqual(['load:dsn_gone']);
  });

  it('passes an outage along rather than calling it a missing design', async () => {
    const { ports } = fakeShares({ loadFails: { kind: 'remote-unavailable', detail: '연결 실패' } });
    const opened = await openSharedDesign('dsn_shared', ports, assetsFor);

    expect(opened.ok).toBe(false);
    if (opened.ok) return;
    expect(opened.error.kind).toBe('remote-unavailable');
  });
});

describe('publishing', () => {
  it('starts private and is changed in one place', async () => {
    const { ports, calls } = fakeShares();
    const before = await ports.visibilityOf('dsn_shared');
    expect(before.ok && before.value).toBe('private');

    await ports.setVisibility('dsn_shared', 'link');
    const after = await ports.visibilityOf('dsn_shared');
    expect(after.ok && after.value).toBe('link');

    await ports.setVisibility('dsn_shared', 'private');
    const withdrawn = await ports.visibilityOf('dsn_shared');
    expect(withdrawn.ok && withdrawn.value).toBe('private');
    expect(calls).toEqual(['set:link', 'set:private']);
  });
});
