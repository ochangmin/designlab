\echo '=================== bucket shape ==================='
select 'T33 bucket is private|got='||public||'|want=f|'||case when public=false then 'PASS' else 'FAIL' end from storage.buckets where id='assets';
select 'T34 size ceiling|got='||file_size_limit||'|want=20971520|'||case when file_size_limit=20971520 then 'PASS' else 'FAIL' end from storage.buckets where id='assets';
select 'T35 mime allow-list|got='||array_length(allowed_mime_types,1)||'|want=5|'||case when array_length(allowed_mime_types,1)=5 then 'PASS' else 'FAIL' end from storage.buckets where id='assets';

\echo '=================== a member and their own folder ==================='

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
select 'T36 alice lists her folder|got='||count(*)||'|want=2|'||case when count(*)=2 then 'PASS' else 'FAIL' end from storage.objects where bucket_id='assets';
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
select 'T37 alice lists bob''s folder|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end
from storage.objects where bucket_id='assets' and name like '22222222%';
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (insert into storage.objects (bucket_id,name,owner,metadata) values ('assets','11111111-1111-4111-8111-111111111111/k9.png','11111111-1111-4111-8111-111111111111','{"size":1}'::jsonb) returning 1)
select 'T38 alice files into her own folder|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from x;
rollback;

\echo '--- T39 EXPECT ERROR: alice files into bob''s folder ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
insert into storage.objects (bucket_id,name,owner,metadata) values ('assets','22222222-2222-4222-8222-222222222222/evil.png','11111111-1111-4111-8111-111111111111','{"size":1}'::jsonb);
rollback;

\echo '--- T40 EXPECT ERROR: alice files with NO folder at all ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
insert into storage.objects (bucket_id,name,owner,metadata) values ('assets','bare.png','11111111-1111-4111-8111-111111111111','{"size":1}'::jsonb);
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (delete from storage.objects where bucket_id='assets' and name='11111111-1111-4111-8111-111111111111/k2.png' returning 1)
select 'T41 alice deletes her own object|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (delete from storage.objects where bucket_id='assets' and name='22222222-2222-4222-8222-222222222222/k3.png' returning 1)
select 'T42 alice deletes bob''s object|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (update storage.objects set name='11111111-1111-4111-8111-111111111111/swapped.png' where name='11111111-1111-4111-8111-111111111111/k1.png' returning 1)
select 'T43 no update policy: rewrite in place|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"44444444-4444-4444-8444-444444444444"}';
select 'T44 suspended member loses own objects|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from storage.objects where bucket_id='assets';
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
select 'T45 the folderless object is invisible|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from storage.objects where name='loose.png';
rollback;

\echo '=================== share links: the bytes ==================='

\echo '--- T46 anon reads an image of a PUBLISHED design ---'
begin;
  set local role postgres; update public.designs set visibility='link' where id='d-alice-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T46 anon reads published image|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end
  from storage.objects where name='11111111-1111-4111-8111-111111111111/k1.png';
rollback;

\echo '--- T47 anon reads a NEIGHBOUR image in the same folder, not named by the share ---'
begin;
  set local role postgres; update public.designs set visibility='link' where id='d-alice-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T47 anon reads unshared neighbour|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end
  from storage.objects where name='11111111-1111-4111-8111-111111111111/k2.png';
rollback;

\echo '--- T48 ADVERSARIAL: bob publishes a design claiming alice''s key, anon follows it ---'
begin;
  set local role postgres;
  update public.designs set visibility='link', asset_keys=array['k1.png'] where id='d-bob-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T48 forged asset_keys reach alice''s object|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end
  from storage.objects where name='11111111-1111-4111-8111-111111111111/k1.png';
rollback;

\echo '--- T49 withdrawing the link withdraws the image ---'
begin;
  set local role postgres; update public.designs set visibility='private' where id='d-alice-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T49 withdrawn link hides image|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end
  from storage.objects where name='11111111-1111-4111-8111-111111111111/k1.png';
rollback;

\echo '--- T50 a suspended member''s published link still serves (documented choice) ---'
begin;
  set local role postgres; update public.designs set visibility='link' where id='d-ghost-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T50 suspended member''s link still reads|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end
  from public.designs where id='d-ghost-1';
rollback;

\echo '--- T51 the same read through an ALIASED table (policy must still resolve) ---'
begin;
  set local role postgres; update public.designs set visibility='link' where id='d-alice-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T51 anon reads published image via alias|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end
  from storage.objects o where o.name='11111111-1111-4111-8111-111111111111/k1.png';
rollback;

\echo '--- T52 a signed-in member reads ANOTHER member''s published image ---'
begin;
  set local role postgres; update public.designs set visibility='link' where id='d-alice-1';
  set local role authenticated; set local request.jwt.claims = '{"sub":"22222222-2222-4222-8222-222222222222"}';
  select 'T52 bob reads alice''s published image|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end
  from storage.objects where name='11111111-1111-4111-8111-111111111111/k1.png';
rollback;

\echo '--- T53 ...and still NOT her unpublished one ---'
begin;
  set local role postgres; update public.designs set visibility='link' where id='d-alice-1';
  set local role authenticated; set local request.jwt.claims = '{"sub":"22222222-2222-4222-8222-222222222222"}';
  select 'T53 bob reads alice''s other image|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end
  from storage.objects where name='11111111-1111-4111-8111-111111111111/k2.png';
rollback;

\echo '--- T54 a design titled like a path cannot smuggle a folder in ---'
begin;
  set local role postgres;
  update public.designs set visibility='link',
    name='11111111-1111-4111-8111-111111111111/k2.png', asset_keys=array['nope.png']
  where id='d-bob-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T54 title-shaped-as-path admits nothing|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end
  from storage.objects where name='11111111-1111-4111-8111-111111111111/k2.png';
rollback;
