import { describe, expect, it } from 'vitest';

import type { AssetStore } from '../src/application/assetStore.js';
import {
  dehydrateDesign,
  hydrateDesign,
  inlineDesignAssets,
  INLINE_LIMIT_BYTES,
} from '../src/application/designAssets.js';
import {
  assetKeyOf,
  assetRef,
  collectImageSources,
  decodeDataUrl,
  encodeDataUrl,
  type AssetBytes,
  type AssetKey,
} from '../src/domain/assetRefs.js';
import type { Design, Page } from '../src/domain/document.js';
import { SCHEMA_VERSION } from '../src/domain/document.js';
import { createImage, createShape } from '../src/domain/elements.js';
import type { StudioError } from '../src/domain/errors.js';
import { err, ok, type Result } from '../src/domain/result.js';

const rect = { x: 0, y: 0, width: 10, height: 10 };

const designWith = (...sources: readonly string[]): Design => {
  const page: Page = {
    id: 'pg1',
    name: 'p',
    background: { kind: 'solid', color: '#fff' },
    transition: 'fade',
    elements: [createShape('rectangle', rect), ...sources.map((src) => createImage(src, rect))],
  };
  return {
    id: 'dsn1',
    schemaVersion: SCHEMA_VERSION,
    name: 'test',
    width: 100,
    height: 100,
    pages: [page],
    palette: [],
    createdAt: 0,
    updatedAt: 0,
  };
};

const sourcesOf = (design: Design): readonly string[] => collectImageSources(design);

const dataUrl = (length: number, byte = 7): string =>
  encodeDataUrl({ mediaType: 'image/png', bytes: new Uint8Array(length).fill(byte) });

/** Over the limit, so a store should take it. */
const heavy = (byte = 7): string => dataUrl(INLINE_LIMIT_BYTES + 1, byte);
/** Under the limit, so it should stay inside the document. */
const light = (): string => dataUrl(16, 3);

interface Fake extends AssetStore {
  /** Every source whose bytes were actually filed, in order. */
  readonly kept: readonly string[];
}

const fakeStore = (
  options: {
    readonly missing?: readonly AssetKey[];
    readonly keepFails?: StudioError;
    readonly readFails?: StudioError;
  } = {},
): Fake => {
  const kept: string[] = [];
  const keys = new Map<string, AssetKey>();
  const stored = new Map<AssetKey, AssetBytes>();
  let filed = 0;

  const missing = (key: AssetKey): boolean => (options.missing ?? []).includes(key);

  const read = (key: AssetKey): Result<AssetBytes, StudioError> => {
    if (missing(key)) return err({ kind: 'asset-missing', assetKey: key });
    if (options.readFails) return err(options.readFails);
    return ok(stored.get(key) ?? { mediaType: 'image/png', bytes: new Uint8Array() });
  };

  return {
    kind: 'local',
    kept,

    keep: (src: string): Promise<Result<AssetKey, StudioError>> => {
      const known = keys.get(src);
      if (known !== undefined) return Promise.resolve(ok(known));
      if (options.keepFails) return Promise.resolve(err(options.keepFails));
      filed += 1;
      const key: AssetKey = `${String(filed).padStart(64, '0')}.png`;
      kept.push(src);
      keys.set(src, key);
      stored.set(key, decodeDataUrl(src) ?? { mediaType: 'image/png', bytes: new Uint8Array() });
      return Promise.resolve(ok(key));
    },

    keyOfSource: (src: string): AssetKey | null => keys.get(src) ?? null,

    source: (key: AssetKey): Promise<Result<string, StudioError>> => {
      const bytes = read(key);
      if (!bytes.ok) return Promise.resolve(bytes);
      const url = `blob:test/${key}`;
      keys.set(url, key);
      return Promise.resolve(ok(url));
    },

    bytes: (key: AssetKey): Promise<Result<AssetBytes, StudioError>> => Promise.resolve(read(key)),
  };
};

describe('saving a document', () => {
  it('files a heavy inline image and leaves a reference in its place', async () => {
    const assets = fakeStore();
    const photo = heavy();
    const result = await dehydrateDesign(designWith(photo, light()), assets);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const [first, second] = sourcesOf(result.value);
    expect(assetKeyOf(first ?? '')).not.toBeNull();
    expect(second).toBe(light());
    expect(assets.kept).toEqual([photo]);
  });

  it('files each distinct image once, however many elements show it', async () => {
    const assets = fakeStore();
    const photo = heavy();
    const result = await dehydrateDesign(designWith(photo, photo, photo), assets);
    expect(result.ok).toBe(true);
    expect(assets.kept).toEqual([photo]);
    if (result.ok) expect(sourcesOf(result.value)).toHaveLength(1);
  });

  it('moves no bytes on a second save of the same document', async () => {
    // What keeps a 700 ms autosave cheap: the store already knows this source,
    // so nothing is hashed or uploaded again.
    const assets = fakeStore();
    const design = designWith(heavy());
    await dehydrateDesign(design, assets);
    const again = await dehydrateDesign(design, assets);
    expect(again.ok).toBe(true);
    expect(assets.kept).toHaveLength(1);
  });

  it('returns the very same document when there is nothing to move', async () => {
    const assets = fakeStore();
    const design = designWith(light(), assetRef(`${'b'.repeat(64)}.png`));
    const result = await dehydrateDesign(design, assets);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(design);
    expect(assets.kept).toEqual([]);
  });

  it('reports a store that cannot file the bytes instead of saving a document that would not fit', async () => {
    const assets = fakeStore({ keepFails: { kind: 'storage-quota-exceeded', detail: '브라우저 저장 공간' } });
    const result = await dehydrateDesign(designWith(heavy()), assets);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('storage-quota-exceeded');
  });
});

describe('opening a document', () => {
  it('gives every reference a source the browser can load', async () => {
    const assets = fakeStore();
    const key = `${'c'.repeat(64)}.png`;
    const result = await hydrateDesign(designWith(assetRef(key), light()), assets);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(sourcesOf(result.value)).toEqual([`blob:test/${key}`, light()]);
  });

  it('keeps the reference for an asset the store does not have, and still opens the design', async () => {
    const key = `${'d'.repeat(64)}.png`;
    const assets = fakeStore({ missing: [key] });
    const result = await hydrateDesign(designWith(assetRef(key)), assets);
    expect(result.ok).toBe(true);
    // The reference survives, so the next save cannot overwrite it with
    // nothing: the bytes may be waiting in another browser.
    if (result.ok) expect(sourcesOf(result.value)).toEqual([assetRef(key)]);
  });

  it('reports a store failure that is not a missing asset', async () => {
    const assets = fakeStore({ readFails: { kind: 'remote-unavailable', detail: '연결 끊김' } });
    const result = await hydrateDesign(designWith(assetRef(`${'e'.repeat(64)}.png`)), assets);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('remote-unavailable');
  });

  it('saves a document it opened back to the same references', async () => {
    // The round trip that matters: open, touch nothing, save. The references
    // must come back unchanged, with no re-upload.
    const assets = fakeStore();
    const photo = heavy();
    const saved = await dehydrateDesign(designWith(photo), assets);
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;

    const opened = await hydrateDesign(saved.value, assets);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;
    expect(sourcesOf(opened.value)[0]?.startsWith('blob:')).toBe(true);

    const resaved = await dehydrateDesign(opened.value, assets);
    expect(resaved.ok).toBe(true);
    if (resaved.ok) expect(sourcesOf(resaved.value)).toEqual(sourcesOf(saved.value));
    expect(assets.kept).toEqual([photo]);
  });
});

describe('writing a file that has to stand alone', () => {
  it('puts the bytes back inside the document', async () => {
    const assets = fakeStore();
    const photo = heavy(9);
    const saved = await dehydrateDesign(designWith(photo), assets);
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;

    const inlined = await inlineDesignAssets(saved.value, assets);
    expect(inlined.ok).toBe(true);
    if (!inlined.ok) return;
    expect(sourcesOf(inlined.value)).toEqual([photo]);
  });

  it('puts the bytes back for a design that is open, whose sources are blob urls', async () => {
    // The real export path, and the one a reference-only search misses: by the
    // time anybody exports, the document holds the URLs `hydrateDesign`
    // minted, not the references it was loaded from.
    const assets = fakeStore();
    const photo = heavy(4);
    const saved = await dehydrateDesign(designWith(photo), assets);
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;
    const opened = await hydrateDesign(saved.value, assets);
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;
    expect(sourcesOf(opened.value)[0]?.startsWith('blob:')).toBe(true);

    const inlined = await inlineDesignAssets(opened.value, assets);
    expect(inlined.ok).toBe(true);
    if (inlined.ok) expect(sourcesOf(inlined.value)).toEqual([photo]);
  });

  it('leaves a missing asset as a reference rather than failing the export', async () => {
    const key = `${'f'.repeat(64)}.png`;
    const assets = fakeStore({ missing: [key] });
    const result = await inlineDesignAssets(designWith(assetRef(key)), assets);
    expect(result.ok).toBe(true);
    if (result.ok) expect(sourcesOf(result.value)).toEqual([assetRef(key)]);
  });
});
