/**
 * Moving image bytes in and out of a document.
 *
 * Three crossings, and they are the only three:
 *
 * - **save** — anything heavy that still travels inline is filed in the asset
 *   store and replaced by a reference, so the document that reaches
 *   `localStorage` or Postgres is small.
 * - **open** — references become URLs the browser can load, so every renderer
 *   keeps reading `element.src` and nothing below this line knows an asset
 *   store exists.
 * - **export** — references become data URLs, because an SVG or a `.designlab`
 *   file has to stand on its own after it leaves the app.
 *
 * Small sources stay inline. The generated backgrounds and patterns in
 * `domain/graphics.ts` are a few kilobytes of SVG markup each, and filing them
 * separately would add a round trip per element and buy nothing.
 */

import {
  assetKeyOf,
  assetRef,
  collectAssetKeys,
  collectImageSources,
  decodeDataUrl,
  encodeDataUrl,
  mapImageSources,
} from '../domain/assetRefs.js';
import type { Design } from '../domain/document.js';
import type { StudioError } from '../domain/errors.js';
import { ok, type Result } from '../domain/result.js';
import type { AssetStore } from './assetStore.js';

/**
 * Under this, the bytes ride inside the document. 64 KB of decoded payload
 * covers every built-in graphic and icon while sending every photograph and
 * every rasterised PDF page to the store.
 */
export const INLINE_LIMIT_BYTES = 64 * 1024;

/**
 * Replace heavy inline sources with references, ready to be persisted.
 *
 * A store that cannot file the bytes fails the save rather than quietly
 * writing a document that would exceed the quota a moment later: the editor
 * reports it, and nothing is lost, because the design is still open.
 */
export const dehydrateDesign = async (
  design: Design,
  assets: AssetStore,
): Promise<Result<Design, StudioError>> => {
  const replacement = new Map<string, string>();

  for (const src of collectImageSources(design)) {
    if (assetKeyOf(src) !== null) continue;

    // A source the store already knows — one it minted when the design was
    // opened, or filed on an earlier save. No bytes move, and no hash is
    // recomputed, which is what keeps a 700 ms autosave cheap.
    const known = assets.keyOfSource(src);
    if (known !== null) {
      replacement.set(src, assetRef(known));
      continue;
    }

    const inline = decodeDataUrl(src);
    if (inline === null || inline.bytes.length <= INLINE_LIMIT_BYTES) continue;

    const kept = await assets.keep(src);
    if (!kept.ok) return kept;
    replacement.set(src, assetRef(kept.value));
  }

  return ok(mapImageSources(design, (src) => replacement.get(src) ?? src));
};

/**
 * Turn references into loadable URLs.
 *
 * An asset the store does not have is left as its reference: one lost image
 * must not stop a design from opening, and keeping the reference means the
 * next save does not overwrite it with nothing. The renderers show that
 * element as a placeholder.
 */
export const hydrateDesign = async (
  design: Design,
  assets: AssetStore,
): Promise<Result<Design, StudioError>> => {
  const sources = new Map<string, string>();

  for (const key of collectAssetKeys(design)) {
    const source = await assets.source(key);
    if (source.ok) {
      sources.set(key, source.value);
      continue;
    }
    if (source.error.kind === 'asset-missing') continue;
    return source;
  }

  return ok(
    mapImageSources(design, (src) => {
      const key = assetKeyOf(src);
      return key === null ? src : sources.get(key) ?? src;
    }),
  );
};

/**
 * Put every byte back inside the document, for a file that has to be readable
 * without this app: an SVG, or an exported `.designlab.json`.
 *
 * Both kinds of stored source have to be answered here. An open design holds
 * the blob URLs `hydrateDesign` minted, not the references it was loaded
 * from, so looking only for `asset:` would quietly write a file pointing at
 * a URL that means nothing outside this tab.
 */
export const inlineDesignAssets = async (
  design: Design,
  assets: AssetStore,
): Promise<Result<Design, StudioError>> => {
  const replacement = new Map<string, string>();

  for (const src of collectImageSources(design)) {
    const key = assetKeyOf(src) ?? assets.keyOfSource(src);
    // Already self-contained — a data URL — or an address the reader can
    // follow on its own.
    if (key === null) continue;

    const bytes = await assets.bytes(key);
    if (bytes.ok) {
      replacement.set(src, encodeDataUrl(bytes.value));
      continue;
    }
    // Bytes we cannot find leave the source as it stands: that element will be
    // missing from the file, which is one element rather than no file.
    if (bytes.error.kind === 'asset-missing') continue;
    return bytes;
  }

  return ok(mapImageSources(design, (src) => replacement.get(src) ?? src));
};
