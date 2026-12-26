-- BIPKO Studio — the bucket that holds uploaded images.
--
-- Apply after 0001. Idempotent: running it twice is safe.
--
-- Why a bucket at all: a design used to carry its images inside it as data
-- URLs, which meant one photograph could fill the browser's whole
-- `localStorage` quota and a member's `designs` row carried megabytes of
-- base64 on every save. The document now holds an `asset:<sha-256>.<ext>`
-- reference and the bytes live here.
--
-- The security position is the same as 0001: the client holds only the anon
-- key, so the rules that matter are the policies below. An object's path is
-- `<owner uuid>/<key>`, and a member may touch only the folder named after
-- their own user id — the first path segment is checked, not trusted.

-- ──────────────────────────────────────────────────────────── bucket ──

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'assets',
  'assets',
  -- Private. Images are read through the SDK with the member's own session and
  -- handed to the page as a blob URL, so nothing is served from a guessable
  -- address and no signed URL can expire mid-edit.
  false,
  -- The editor refuses an upload over 8 MB. The ceiling here is higher
  -- because a page rasterised out of an imported PDF is also filed as an
  -- asset and can be several times the size of a photograph.
  20971520,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ────────────────────────────────────────────────────────── policies ──

-- Row-level security is already on for `storage.objects`; these policies are
-- what makes any access possible at all.

drop policy if exists assets_read_own on storage.objects;
drop policy if exists assets_insert_own on storage.objects;
drop policy if exists assets_delete_own on storage.objects;

-- `storage.foldername(name)` splits the object path; element 1 is the folder
-- the object sits in, which must be the member's own id.
create policy assets_read_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'assets'
    and (storage.foldername(name))[1] = auth.uid()::text
    and not public.is_disabled()
  );

create policy assets_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'assets'
    and (storage.foldername(name))[1] = auth.uid()::text
    and not public.is_disabled()
  );

-- Delete, but deliberately no update: a key is the digest of the body, so an
-- object can be removed and re-filed, never rewritten in place with different
-- bytes under a name that claims to be their hash.
create policy assets_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'assets'
    and (storage.foldername(name))[1] = auth.uid()::text
    and not public.is_disabled()
  );

-- ───────────────────────────────────────────────────────────── notes ──
--
-- Orphans: deleting a design does not delete the objects it referred to, and
-- the app does not reference-count them — the same photograph may well be in
-- another design, because the key is a content address. They are reclaimed by
-- a sweep instead (`application/assetSweep.ts`), which the member runs from
-- "저장 공간" on the home screen: it reads every one of their documents, takes
-- the union of the keys those name, and offers whatever this bucket holds
-- beyond it. No policy here needs to change for that — listing and deleting
-- are already what `assets_read_own` and `assets_delete_own` allow, and only
-- within the member's own folder.
--
-- An admin can read every member's `designs` row (0001), but not their
-- objects: no admin policy is granted here. Member management does not need
-- to look at people's photographs.
