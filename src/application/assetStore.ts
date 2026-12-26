/**
 * Where image bytes live.
 *
 * Uploads used to travel inside the document as data URLs. That made saving
 * simple and sharing automatic, but it also meant one photo could fill the
 * browser's whole `localStorage` quota, and a signed-in member's row carried
 * megabytes of base64 for every save. This port moves the bytes out: the
 * document keeps an `asset:` reference, and the bytes sit in the browser's
 * IndexedDB or in the member's Storage bucket.
 *
 * One port, two backends, one owner of the choice — the same shape
 * `projectStore.ts` already uses, and for the same reason: the editor and the
 * renderers never learn which of the two answered.
 *
 * Keys are content addresses, so storing is idempotent. Saving the same
 * document twice re-files nothing, and the same photo in two designs is one
 * object.
 */

import {
  assetKeyFor,
  decodeDataUrl,
  storableMediaType,
  type AssetBytes,
  type AssetKey,
} from '../domain/assetRefs.js';
import type { StudioError } from '../domain/errors.js';
import { err, ok, type Result } from '../domain/result.js';
import { indexedDbAssets } from './assetDb.js';
import { supabaseAssets } from './supabase/assetAdapter.js';

export type { AssetBytes, AssetKey };

/**
 * What a place to keep bytes has to be able to do. Deliberately smaller than
 * the port: key derivation and the session's URLs are shared, so each backend
 * is only a read and a write.
 */
export interface AssetBackend {
  readonly kind: 'local' | 'remote';
  put(key: AssetKey, asset: AssetBytes): Promise<Result<void, StudioError>>;
  get(key: AssetKey): Promise<Result<AssetBytes, StudioError>>;
}

/**
 * One object as the store holds it, for taking stock rather than for drawing.
 * The size is carried instead of the bytes so that counting a folder of
 * photographs does not mean loading one.
 */
export interface ShelvedAsset {
  readonly key: AssetKey;
  readonly bytes: number;
  /** When it was filed, or `null` when the store does not record that. */
  readonly storedAt: number | null;
}

/**
 * What a store that owns its bytes can tell you about them, and what it can
 * throw away. Separate from `AssetBackend` because not every backend owns its
 * bytes: the one behind a share link reads somebody else's folder, and a
 * visitor has no business taking stock of it or deleting from it.
 */
export interface AssetShelf {
  readonly kind: 'local' | 'remote';
  /** Every object this store holds. Not paginated: the caller wants all of it. */
  list(): Promise<Result<readonly ShelvedAsset[], StudioError>>;
  /** Throw these away. Answers how many were actually removed. */
  remove(keys: readonly AssetKey[]): Promise<Result<number, StudioError>>;
}

export interface AssetStore {
  readonly kind: 'local' | 'remote';
  /**
   * File the bytes behind a loadable source — today always a data URL — and
   * answer the key they now live under.
   */
  keep(src: string): Promise<Result<AssetKey, StudioError>>;
  /**
   * The key a source this store has already handled stands for, or `null`.
   * Sync, so that saving a document the store itself hydrated costs nothing.
   */
  keyOfSource(src: string): AssetKey | null;
  /** A URL the browser can load this asset from. Minted once per session. */
  source(key: AssetKey): Promise<Result<string, StudioError>>;
  /** The bytes themselves, for writing a file that has to stand alone. */
  bytes(key: AssetKey): Promise<Result<AssetBytes, StudioError>>;
}

const digestHex = async (bytes: Uint8Array): Promise<string> => {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
};

export const assetStoreOver = (backend: AssetBackend): AssetStore => {
  /** key → a URL this session minted for it, and the way back. */
  const sourceOf = new Map<AssetKey, string>();
  const keyOf = new Map<string, AssetKey>();

  const remember = (src: string, key: AssetKey): void => {
    keyOf.set(src, key);
  };

  return {
    kind: backend.kind,

    keep: async (src: string): Promise<Result<AssetKey, StudioError>> => {
      const known = keyOf.get(src);
      if (known !== undefined) return ok(known);

      const asset = decodeDataUrl(src);
      if (asset === null) {
        return err({ kind: 'asset-unreadable', fileName: '이미지', detail: '읽을 수 없는 이미지 주소' });
      }
      if (!storableMediaType(asset.mediaType)) {
        return err({ kind: 'unsupported-asset', fileName: '이미지', mediaType: asset.mediaType });
      }

      let key: AssetKey | null;
      try {
        key = assetKeyFor(await digestHex(asset.bytes), asset.mediaType);
      } catch (cause) {
        // `crypto.subtle` is absent outside a secure context. Without a digest
        // there is no key, so the caller has to keep the bytes inline.
        return err({
          kind: 'storage-unavailable',
          detail: cause instanceof Error ? cause.message : '이미지 해시를 계산할 수 없습니다',
        });
      }
      if (key === null) {
        return err({ kind: 'unsupported-asset', fileName: '이미지', mediaType: asset.mediaType });
      }

      const stored = await backend.put(key, asset);
      if (!stored.ok) return stored;
      remember(src, key);
      return ok(key);
    },

    keyOfSource: (src: string): AssetKey | null => keyOf.get(src) ?? null,

    source: async (key: AssetKey): Promise<Result<string, StudioError>> => {
      const cached = sourceOf.get(key);
      if (cached !== undefined) return ok(cached);
      const got = await backend.get(key);
      if (!got.ok) return got;
      // A blob URL rather than a data URL: it costs no base64, it is
      // same-origin so an export canvas is never tainted, and unlike a signed
      // remote URL it cannot expire while the editor is open.
      const url = URL.createObjectURL(new Blob([got.value.bytes], { type: got.value.mediaType }));
      sourceOf.set(key, url);
      remember(url, key);
      return ok(url);
    },

    bytes: (key: AssetKey): Promise<Result<AssetBytes, StudioError>> => backend.get(key),
  };
};

/** The browser's own store: no account needed, and it works offline. */
export const localAssets: AssetStore = assetStoreOver(indexedDbAssets);

/** The signed-in member's bucket, so their images follow them to any browser. */
export const remoteAssets: AssetStore = assetStoreOver(supabaseAssets);

/**
 * One owner of the choice, and it has to be the same answer
 * `chooseProjectStore` gives: a document saved to the server must refer to
 * assets the server holds, or opening it elsewhere would find nothing.
 */
export const chooseAssetStore = (usesRemoteStorage: boolean): AssetStore =>
  usesRemoteStorage ? remoteAssets : localAssets;
