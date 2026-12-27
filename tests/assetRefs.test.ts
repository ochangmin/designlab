import { describe, expect, it } from 'vitest';

import {
  assetKeyFor,
  assetKeyOf,
  assetRef,
  collectAssetKeys,
  collectImageSources,
  decodeDataUrl,
  encodeDataUrl,
  isAssetKey,
  isAssetRef,
  mapImageSources,
  mediaTypeOfKey,
  storableMediaType,
} from '../src/domain/assetRefs.js';
import type { Design, Page } from '../src/domain/document.js';
import { SCHEMA_VERSION } from '../src/domain/document.js';
import { createImage, createShape } from '../src/domain/elements.js';

const DIGEST = 'a'.repeat(64);

const rect = { x: 0, y: 0, width: 10, height: 10 };

const designWith = (...sources: readonly string[]): Design => {
  const page: Page = {
    id: 'pg1',
    name: 'p',
    background: { kind: 'solid', color: '#fff' },
    transition: 'fade',
    elements: [
      createShape('rectangle', rect),
      ...sources.map((src) => createImage(src, rect)),
    ],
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

describe('keys', () => {
  it('names the media type it was derived from', () => {
    expect(assetKeyFor(DIGEST, 'image/png')).toBe(`${DIGEST}.png`);
    expect(assetKeyFor(DIGEST, 'image/jpeg')).toBe(`${DIGEST}.jpg`);
    expect(mediaTypeOfKey(`${DIGEST}.jpg`)).toBe('image/jpeg');
    expect(mediaTypeOfKey(`${DIGEST}.svg`)).toBe('image/svg+xml');
  });

  it('refuses a media type the stores do not accept', () => {
    expect(storableMediaType('image/png')).toBe(true);
    expect(storableMediaType('image/avif')).toBe(false);
    expect(assetKeyFor(DIGEST, 'image/avif')).toBeNull();
    expect(assetKeyFor(DIGEST, 'application/pdf')).toBeNull();
  });

  it('refuses anything that is not a sha-256 hex digest', () => {
    expect(assetKeyFor('abc', 'image/png')).toBeNull();
    expect(assetKeyFor(DIGEST.toUpperCase(), 'image/png')).toBeNull();
    expect(isAssetKey(`${DIGEST}.png`)).toBe(true);
    expect(isAssetKey(`${DIGEST}.exe`)).toBe(false);
    expect(isAssetKey('nonsense.png')).toBe(false);
  });

  it('answers an unknown extension with a type nothing will try to decode', () => {
    expect(mediaTypeOfKey('whatever')).toBe('application/octet-stream');
  });
});

describe('references', () => {
  it('round-trips a key', () => {
    const ref = assetRef(`${DIGEST}.webp`);
    expect(ref).toBe(`asset:${DIGEST}.webp`);
    expect(isAssetRef(ref)).toBe(true);
    expect(assetKeyOf(ref)).toBe(`${DIGEST}.webp`);
  });

  it('is not confused by the other kinds of source an element can hold', () => {
    for (const src of [
      'data:image/png;base64,AAAA',
      'blob:http://localhost/9f2',
      'https://example.test/a.png',
      'asset:',
      'asset:not-a-digest.png',
      `asset:${DIGEST}`,
    ]) {
      expect(isAssetRef(src), src).toBe(false);
      expect(assetKeyOf(src), src).toBeNull();
    }
  });
});

describe('reading a document', () => {
  it('collects each distinct image source once, and no other element', () => {
    const design = designWith('data:image/png;base64,AA', 'data:image/png;base64,AA', 'https://example.test/b.png');
    expect(collectImageSources(design)).toEqual(['data:image/png;base64,AA', 'https://example.test/b.png']);
  });

  it('collects only the sources that are references', () => {
    const design = designWith(assetRef(`${DIGEST}.png`), 'data:image/png;base64,AA', assetRef(`${DIGEST}.png`));
    expect(collectAssetKeys(design)).toEqual([`${DIGEST}.png`]);
  });
});

describe('rewriting a document', () => {
  it('replaces image sources and leaves everything else alone', () => {
    const design = designWith('one', 'two');
    const next = mapImageSources(design, (src) => `${src}!`);
    const elements = next.pages[0]?.elements ?? [];
    expect(elements.map((element) => (element.type === 'image' ? element.src : element.type))).toEqual([
      'shape',
      'one!',
      'two!',
    ]);
  });

  it('returns the very same objects when no source changes', () => {
    // Autosave compares documents, so a save that moves no bytes must not
    // look like an edit.
    const design = designWith('one', 'two');
    const next = mapImageSources(design, (src) => src);
    expect(next).toBe(design);
    expect(next.pages[0]).toBe(design.pages[0]);
  });

  it('leaves a page alone when only another page changes', () => {
    const design = designWith('one');
    const second: Page = { id: 'pg2', name: 'q', background: { kind: 'none' }, elements: [], transition: 'fade' };
    const twoPages: Design = { ...design, pages: [...design.pages, second] };
    const next = mapImageSources(twoPages, (src) => `${src}!`);
    expect(next).not.toBe(twoPages);
    expect(next.pages[1]).toBe(second);
  });
});

describe('data urls', () => {
  it('round-trips bytes', () => {
    const bytes = Uint8Array.from([0, 1, 2, 253, 254, 255]);
    const url = encodeDataUrl({ mediaType: 'image/png', bytes });
    expect(url.startsWith('data:image/png;base64,')).toBe(true);
    const decoded = decodeDataUrl(url);
    expect(decoded?.mediaType).toBe('image/png');
    expect([...(decoded?.bytes ?? [])]).toEqual([...bytes]);
  });

  it('round-trips a payload larger than one argument stack', () => {
    // Encoding spreads the array into `String.fromCharCode`, which overflows
    // past about 64k arguments; this is the case that catches it.
    const bytes = new Uint8Array(200_000);
    for (let index = 0; index < bytes.length; index += 1) bytes[index] = index % 256;
    const decoded = decodeDataUrl(encodeDataUrl({ mediaType: 'image/jpeg', bytes }));
    expect(decoded?.bytes.length).toBe(bytes.length);
    expect(decoded?.bytes[199_999]).toBe(bytes[199_999]);
  });

  it('reads nothing out of a source that is not a base64 data url', () => {
    expect(decodeDataUrl('https://example.test/a.png')).toBeNull();
    expect(decodeDataUrl('data:image/svg+xml,%3Csvg/%3E')).toBeNull();
    expect(decodeDataUrl(assetRef(`${DIGEST}.png`))).toBeNull();
  });
});
