/**
 * The browser's own asset store, on IndexedDB.
 *
 * IndexedDB rather than `localStorage` because that is the whole point of
 * moving the bytes out of the document: `localStorage` holds about 5 MB of
 * UTF-16 text for the entire origin, which two photos exhaust, while
 * IndexedDB stores binary and is measured in hundreds of megabytes. Nothing
 * else about the local store changes — `projectRepository.ts` still writes the
 * documents, which are now small.
 *
 * Every failure is reported, never swallowed: a build in a private window with
 * storage blocked has to be able to say so rather than quietly losing uploads.
 */

import type { AssetBytes, AssetKey } from '../domain/assetRefs.js';
import { mediaTypeOfKey } from '../domain/assetRefs.js';
import type { StudioError } from '../domain/errors.js';
import { err, ok, type Result } from '../domain/result.js';
import type { AssetBackend } from './assetStore.js';

const DB_NAME = 'bipko-studio-assets';
const DB_VERSION = 1;
const STORE = 'assets';

interface StoredRecord {
  readonly key: AssetKey;
  readonly mediaType: string;
  readonly bytes: Uint8Array;
}

const unavailable = (detail: string): StudioError => ({ kind: 'storage-unavailable', detail });

const reasonOf = (error: DOMException | null, fallback: string): string =>
  error?.message !== undefined && error.message !== '' ? error.message : fallback;

/**
 * How long to wait for the database to open before calling it unavailable.
 *
 * An open request does not always fail: queued behind a `deleteDatabase` that
 * is itself waiting for a connection to close, it fires no event at all, ever.
 * Without this the promise would never settle, so the save would hang instead
 * of reporting — and a save that never finishes and never explains itself is
 * the one outcome this codebase refuses to produce.
 */
const OPEN_TIMEOUT_MS = 10_000;

let opened: Promise<Result<IDBDatabase, StudioError>> | null = null;

const open = (): Promise<Result<IDBDatabase, StudioError>> => {
  opened ??= new Promise((resolve) => {
    const factory = globalThis.indexedDB as IDBFactory | undefined;
    if (factory === undefined) {
      resolve(err(unavailable('이 브라우저에서 IndexedDB를 쓸 수 없습니다')));
      return;
    }

    let request: IDBOpenDBRequest;
    try {
      request = factory.open(DB_NAME, DB_VERSION);
    } catch (cause) {
      resolve(err(unavailable(cause instanceof Error ? cause.message : '저장소를 열 수 없습니다')));
      return;
    }

    let settled = false;
    const stalled = globalThis.setTimeout(() => {
      settled = true;
      resolve(err(unavailable('저장소가 응답하지 않습니다 — 이 사이트의 다른 탭을 닫고 새로고침해 주세요')));
    }, OPEN_TIMEOUT_MS);

    const settle = (result: Result<IDBDatabase, StudioError>): void => {
      if (settled) {
        // The open arrived after we gave up on it. Let go of the connection:
        // holding one nothing can reach is what blocks the next open.
        if (result.ok) result.value.close();
        return;
      }
      settled = true;
      globalThis.clearTimeout(stalled);
      resolve(result);
    };

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'key' });
    };
    request.onerror = () => settle(err(unavailable(reasonOf(request.error, '저장소를 열 수 없습니다'))));
    request.onblocked = () => settle(err(unavailable('다른 탭이 저장소를 잡고 있습니다')));
    request.onsuccess = () => settle(ok(request.result));
  });

  return opened.then((result) => {
    // A failed open is not cached: storage can come back — the user closes the
    // other tab, or leaves private browsing — and the next upload should try.
    if (!result.ok) opened = null;
    return result;
  });
};

export const indexedDbAssets: AssetBackend = {
  kind: 'local',

  put: async (key: AssetKey, asset: AssetBytes): Promise<Result<void, StudioError>> => {
    const db = await open();
    if (!db.ok) return db;

    return new Promise((resolve) => {
      let transaction: IDBTransaction;
      try {
        transaction = db.value.transaction(STORE, 'readwrite');
      } catch (cause) {
        resolve(err(unavailable(cause instanceof Error ? cause.message : '쓰기를 시작할 수 없습니다')));
        return;
      }

      const record: StoredRecord = { key, mediaType: asset.mediaType, bytes: asset.bytes };
      transaction.objectStore(STORE).put(record);
      transaction.oncomplete = () => resolve(ok(undefined));
      transaction.onabort = () => {
        const error = transaction.error;
        resolve(
          err(
            error?.name === 'QuotaExceededError'
              ? { kind: 'storage-quota-exceeded', detail: '브라우저 저장 공간' }
              : unavailable(reasonOf(error, '이미지를 저장하지 못했습니다')),
          ),
        );
      };
    });
  },

  get: async (key: AssetKey): Promise<Result<AssetBytes, StudioError>> => {
    const db = await open();
    if (!db.ok) return db;

    return new Promise((resolve) => {
      let transaction: IDBTransaction;
      try {
        transaction = db.value.transaction(STORE, 'readonly');
      } catch (cause) {
        resolve(err(unavailable(cause instanceof Error ? cause.message : '읽기를 시작할 수 없습니다')));
        return;
      }

      const request = transaction.objectStore(STORE).get(key);
      request.onerror = () => resolve(err(unavailable(reasonOf(request.error, '이미지를 읽지 못했습니다'))));
      request.onsuccess = () => {
        const record = request.result as StoredRecord | undefined;
        if (record === undefined) {
          resolve(err({ kind: 'asset-missing', assetKey: key }));
          return;
        }
        resolve(
          ok({
            // The key names the media type, so a record written by an older
            // version without one still answers correctly.
            mediaType: record.mediaType === '' ? mediaTypeOfKey(key) : record.mediaType,
            bytes: record.bytes,
          }),
        );
      };
    });
  },
};
