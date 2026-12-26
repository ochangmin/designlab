/**
 * Image bytes kept in the signed-in member's Storage bucket.
 *
 * Objects are filed under `<owner>/<key>`, which is what the bucket policies
 * in `supabase/migrations/0002_asset_storage.sql` read: a member may write and
 * read only the folder named after their own user id. The key is already a
 * content address, so an upload of bytes that are there is a no-op and two
 * designs sharing a photo share one object.
 *
 * Bytes come back as bytes, never as a public or signed URL. `assetStore.ts`
 * turns them into a blob URL, which keeps the bucket private, keeps an export
 * canvas untainted, and cannot expire in the middle of a long edit.
 */

import { mediaTypeOfKey, type AssetBytes, type AssetKey } from '../../domain/assetRefs.js';
import type { StudioError } from '../../domain/errors.js';
import { err, ok, type Result } from '../../domain/result.js';
import type { AssetBackend } from '../assetStore.js';
import { supabase } from './client.js';

const BUCKET = 'assets';

const unavailable = (detail: string): StudioError => ({ kind: 'remote-unavailable', detail });

/** Storage reports a missing object by message rather than by a code. */
const isMissing = (message: string): boolean => /not.?found|does not exist|no such/i.test(message);

/** An upload of an object already filed under this content address. */
const isDuplicate = (message: string): boolean => /duplicate|already exists|resource already/i.test(message);

type Located = { readonly client: NonNullable<ReturnType<typeof supabase>>; readonly path: string };

const locate = async (key: AssetKey): Promise<Result<Located, StudioError>> => {
  const client = supabase();
  if (!client) return err({ kind: 'auth-not-configured' });
  const { data, error } = await client.auth.getUser();
  if (error) return err(unavailable(error.message));
  const owner = data.user?.id;
  if (owner === undefined) return err({ kind: 'not-authenticated' });
  return ok({ client, path: `${owner}/${key}` });
};

export const supabaseAssets: AssetBackend = {
  kind: 'remote',

  put: async (key: AssetKey, asset: AssetBytes): Promise<Result<void, StudioError>> => {
    const located = await locate(key);
    if (!located.ok) return located;

    const { error } = await located.value.client.storage
      .from(BUCKET)
      .upload(located.value.path, new Blob([asset.bytes], { type: asset.mediaType }), {
        contentType: asset.mediaType,
        // Not an overwrite: the path is the digest of the body, so an object
        // already there holds exactly these bytes.
        upsert: false,
      });

    if (error) {
      if (isDuplicate(error.message)) return ok(undefined);
      // A bucket policy refusing the write is a permission failure, not an
      // outage, and the two need different messages.
      return err(
        /policy|unauthor|forbidden/i.test(error.message)
          ? { kind: 'permission-denied', action: '이미지 업로드' }
          : unavailable(error.message),
      );
    }
    return ok(undefined);
  },

  get: async (key: AssetKey): Promise<Result<AssetBytes, StudioError>> => {
    const located = await locate(key);
    if (!located.ok) return located;

    const { data, error } = await located.value.client.storage.from(BUCKET).download(located.value.path);
    if (error) {
      return err(isMissing(error.message) ? { kind: 'asset-missing', assetKey: key } : unavailable(error.message));
    }
    if (data === null) return err({ kind: 'asset-missing', assetKey: key });

    return ok({
      mediaType: data.type === '' ? mediaTypeOfKey(key) : data.type,
      bytes: new Uint8Array(await data.arrayBuffer()),
    });
  },
};

/**
 * Read-only bytes from one member's folder, for a visitor following a share
 * link. The owner is named by the shared design's own row rather than by a
 * session, because there may not be one: the policy `assets_read_shared` in
 * migration 0003 admits each object on its own, by name, for as long as some
 * published design refers to it.
 *
 * Writing is refused rather than left to the policy: a visitor has no folder
 * of their own to write to, and saying so here keeps the refusal readable.
 */
export const sharedAssetBackend = (owner: string): AssetBackend => ({
  kind: 'remote',

  put: async (): Promise<Result<void, StudioError>> =>
    err({ kind: 'permission-denied', action: '공유된 디자인에 이미지 추가' }),

  get: async (key: AssetKey): Promise<Result<AssetBytes, StudioError>> => {
    const client = supabase();
    if (!client) return err({ kind: 'auth-not-configured' });

    const { data, error } = await client.storage.from(BUCKET).download(`${owner}/${key}`);
    if (error) {
      return err(isMissing(error.message) ? { kind: 'asset-missing', assetKey: key } : unavailable(error.message));
    }
    if (data === null) return err({ kind: 'asset-missing', assetKey: key });

    return ok({
      mediaType: data.type === '' ? mediaTypeOfKey(key) : data.type,
      bytes: new Uint8Array(await data.arrayBuffer()),
    });
  },
});
