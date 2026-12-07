/**
 * Image sources, and the references that stand in for bytes a document does
 * not carry.
 *
 * An `ImageElement.src` is whatever the browser can load: a data URL for
 * something small and generated, or an `asset:` reference for bytes that live
 * in an asset store. This module owns that grammar — how a reference is spelt,
 * how a key names its media type, and how to rewrite every image source in a
 * document — so that the two stores and the three renderers never disagree
 * about what a source means.
 *
 * Pure on purpose: a key is derived from a digest the caller computed, and
 * nothing here reads or writes anything.
 */

import type { Design } from './document.js';

/** `<sha-256 hex>.<extension>`: content-addressed, and self-describing. */
export type AssetKey = string;

const PREFIX = 'asset:';

const EXTENSIONS: Readonly<Record<string, string>> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
};

const MEDIA_TYPES: Readonly<Record<string, string>> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
};

const KEY = /^[0-9a-f]{64}\.(?:png|jpg|webp|gif|svg)$/;

/** The media types an asset store accepts, which are the ones we can import. */
export const storableMediaType = (mediaType: string): boolean => mediaType in EXTENSIONS;

/**
 * The key bytes of this media type and digest are filed under. Content
 * addressing is what makes storing idempotent: the same image saved twice
 * lands on the same object, so a repeated save uploads nothing.
 */
export const assetKeyFor = (digestHex: string, mediaType: string): AssetKey | null => {
  const extension = EXTENSIONS[mediaType];
  if (extension === undefined || !/^[0-9a-f]{64}$/.test(digestHex)) return null;
  return `${digestHex}.${extension}`;
};

export const isAssetKey = (value: string): value is AssetKey => KEY.test(value);

/** The media type a key names, needed to turn stored bytes back into a blob. */
export const mediaTypeOfKey = (key: AssetKey): string => {
  const extension = key.slice(key.lastIndexOf('.') + 1);
  return MEDIA_TYPES[extension] ?? 'application/octet-stream';
};

export const assetRef = (key: AssetKey): string => `${PREFIX}${key}`;

export const isAssetRef = (src: string): boolean =>
  src.startsWith(PREFIX) && isAssetKey(src.slice(PREFIX.length));

/** The key a reference names, or `null` for any other kind of source. */
export const assetKeyOf = (src: string): AssetKey | null =>
  isAssetRef(src) ? src.slice(PREFIX.length) : null;

/** Every distinct image source in the document, in page then z-order. */
export const collectImageSources = (design: Design): readonly string[] => {
  const sources = new Set<string>();
  for (const page of design.pages) {
    for (const element of page.elements) {
      if (element.type === 'image') sources.add(element.src);
    }
  }
  return [...sources];
};

/** Every distinct asset the document refers to but does not carry. */
export const collectAssetKeys = (design: Design): readonly AssetKey[] => {
  const keys = new Set<AssetKey>();
  for (const source of collectImageSources(design)) {
    const key = assetKeyOf(source);
    if (key !== null) keys.add(key);
  }
  return [...keys];
};

/**
 * Rewrite every image source. Identity is preserved wherever nothing changed —
 * the same page and element objects come back — so that a save which moves no
 * bytes cannot look like an edit to autosave or to React.
 */
export const mapImageSources = (design: Design, map: (src: string) => string): Design => {
  let documentChanged = false;

  const pages = design.pages.map((page) => {
    let pageChanged = false;
    const elements = page.elements.map((element) => {
      if (element.type !== 'image') return element;
      const next = map(element.src);
      if (next === element.src) return element;
      pageChanged = true;
      return { ...element, src: next };
    });
    if (!pageChanged) return page;
    documentChanged = true;
    return { ...page, elements };
  });

  return documentChanged ? { ...design, pages } : design;
};

export interface AssetBytes {
  readonly mediaType: string;
  readonly bytes: Uint8Array;
}

/** A `data:` URL's payload, or `null` when the source is not one we can read. */
export const decodeDataUrl = (src: string): AssetBytes | null => {
  const match = /^data:([^;,]+);base64,(.*)$/s.exec(src);
  if (!match) return null;
  const [, mediaType = '', base64 = ''] = match;
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return { mediaType, bytes };
  } catch {
    return null;
  }
};

export const encodeDataUrl = ({ mediaType, bytes }: AssetBytes): string => {
  let binary = '';
  // Chunked: spreading a multi-megabyte array into one call overflows the
  // argument stack in every engine.
  const CHUNK = 0x8000;
  for (let index = 0; index < bytes.length; index += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(index, index + CHUNK));
  }
  return `data:${mediaType};base64,${btoa(binary)}`;
};
