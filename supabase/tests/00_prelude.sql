-- Stand-ins for the parts of a Supabase project that the migrations lean on.
-- Written to the documented behaviour of auth/GoTrue and storage-api. The
-- migrations themselves are applied verbatim; nothing here edits them.

-- Roles belong to the cluster rather than to one database, so this has to
-- survive being run again against a freshly recreated database.
do $ROLES$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin noinherit bypassrls;
  end if;
end
$ROLES$;
grant anon, authenticated, service_role to postgres;

create schema if not exists auth;
create schema if not exists storage;

create table auth.users (
  id                 uuid primary key default gen_random_uuid(),
  email              text,
  raw_user_meta_data jsonb       not null default '{}'::jsonb,
  raw_app_meta_data  jsonb       not null default '{}'::jsonb,
  created_at         timestamptz not null default now()
);

-- GoTrue's uid(): the `sub` claim of the request's JWT, or NULL when there is
-- no JWT at all (an anon request, or SQL run directly against the database).
create or replace function auth.uid() returns uuid
language sql stable
as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'
  )::uuid
$$;

create table storage.buckets (
  id                 text primary key,
  name               text not null,
  owner              uuid,
  public             boolean not null default false,
  file_size_limit    bigint,
  allowed_mime_types text[],
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

create table storage.objects (
  id         uuid primary key default gen_random_uuid(),
  bucket_id  text references storage.buckets (id),
  name       text,
  owner      uuid,
  metadata   jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (bucket_id, name)
);
alter table storage.objects enable row level security;

-- Every path segment but the last. For `<uuid>/<key>` that is `{<uuid>}`, so
-- element 1 is the folder the object sits in — which is what 0002 reads.
create or replace function storage.foldername(name text) returns text[]
language plpgsql immutable
as $$
declare _parts text[];
begin
  _parts := string_to_array(name, '/');
  return _parts[1 : array_length(_parts, 1) - 1];
end
$$;

create or replace function storage.filename(name text) returns text
language plpgsql immutable
as $$
declare _parts text[];
begin
  _parts := string_to_array(name, '/');
  return _parts[array_length(_parts, 1)];
end
$$;

grant usage on schema storage to anon, authenticated;
grant select on storage.buckets to anon, authenticated;
grant select, insert, delete, update on storage.objects to anon, authenticated;
