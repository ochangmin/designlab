-- BIPKO Studio — read-only share links.
--
-- Apply after 0002. Idempotent: running it twice is safe.
--
-- A member can hand someone a URL that opens one design, read only, with no
-- account needed at the other end. Two things have to be true for that to
-- work, and the second is the one that is easy to forget: the row must be
-- readable by `anon`, and so must the images the document points at. A share
-- link that renders grey placeholders where the photographs were is not a
-- share link, so both are done here, together.
--
-- The link is live, not a snapshot. A visitor sees the design as it is now,
-- and withdrawing the link takes effect at once — there is no copy of the
-- document elsewhere to go stale or to keep serving after a withdrawal.

-- ───────────────────────────────────────────────────────────── columns ──

alter table public.designs
  add column if not exists visibility text not null default 'private';

-- Spelled as a constraint rather than an enum so a later visibility (a link
-- that expires, a link that allows comments) is one migration, not a type
-- rewrite. `private` is the default, so nothing becomes shared by being
-- upgraded to this migration.
alter table public.designs
  drop constraint if exists designs_visibility_check;
alter table public.designs
  add constraint designs_visibility_check check (visibility in ('private', 'link'));

comment on column public.designs.visibility is
  'private: only the owner (and an admin) may read. link: anybody holding the id may read.';

-- The asset keys this document refers to, written by the client on every save
-- from the same `collectAssetKeys` the editor uses. It exists so the storage
-- policy below can ask "is this object part of a shared design?" without
-- opening the jsonb document on every single object read.
--
-- A key is a content address (`<sha-256>.<ext>`), so listing one here reveals
-- nothing about the bytes and grants nothing by itself — the policy still
-- checks that the object sits in that design owner's own folder.
alter table public.designs
  add column if not exists asset_keys text[] not null default '{}';

comment on column public.designs.asset_keys is
  'Denormalised from the document so the assets bucket policy can join against it.';

-- Only shared rows are ever searched this way, so the index carries only those.
create index if not exists designs_shared_asset_keys_idx
  on public.designs using gin (asset_keys)
  where visibility = 'link';

-- ──────────────────────────────────────────────────────────── policies ──

-- Anybody, signed in or not, may read a design that its owner has published.
-- `using` is the whole rule: there is no `with check`, so this policy grants
-- reading only. Writing stays with `designs_owner_all` from 0001.
--
-- A visitor reading such a row also sees its `owner` uuid, which the viewer
-- needs to build the path to the images. That is a bare user id, not a name or
-- an address: `profiles` has no anon policy and is not readable here.
drop policy if exists designs_select_shared on public.designs;
create policy designs_select_shared on public.designs
  for select to anon, authenticated
  using (visibility = 'link');

-- The matching rule for the bytes. An object in the assets bucket may be read
-- by anybody when some published design both lives in that object's folder and
-- names that object among its keys.
--
-- Note what this does NOT do: it does not make the folder readable, and it
-- does not make the member's other objects readable. Each object is admitted
-- on its own, by name, because a design the member chose to publish refers to
-- it. Withdrawing that design withdraws its images in the same statement.
--
-- `objects.name` is written out rather than left bare, and it has to be:
-- `public.designs` has a `name` column of its own — the design's title — which
-- shadows this table's inside the subquery. Bare, the rule would ask whether
-- the folder of a design *called* "제목 없는 디자인" matches its owner's id, which is
-- never true, and the policy would admit nothing at all. That fails closed
-- rather than open, so the symptom is the one this file's header warns about:
-- a share link showing grey placeholders where the photographs were.
drop policy if exists assets_read_shared on storage.objects;
create policy assets_read_shared on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'assets'
    and exists (
      select 1
      from public.designs d
      where d.visibility = 'link'
        and (storage.foldername(objects.name))[1] = d.owner::text
        and storage.filename(objects.name) = any (d.asset_keys)
    )
  );

-- ────────────────────────────────────────────────────────────── grants ──

-- Reading is still governed entirely by the policy above; without the grant
-- the policy would never be consulted, and without the policy the grant
-- would admit nothing.
grant select on public.designs to anon;

-- ─────────────────────────────────────────────────────────────── notes ──
--
-- A suspended member's designs: `designs_owner_all` refuses them to their own
-- account while `public.is_disabled()` holds, but a link they published before
-- being suspended keeps working, because the policy above asks only whether
-- the row says `link`. If suspension should also pull published links, add
-- `and not public.is_disabled()` here — it is left out deliberately, since a
-- link already handed to a client is not the member's own access.
--
-- Enumeration: the id is the only secret. Ids are generated client-side and
-- are long enough not to be guessed in practice, but they are not capability
-- tokens — anybody who learns an id learns the design while it stays
-- published. A link that cannot be guessed from the design's own id would
-- need a separate token column, which is a later migration if it is wanted.
