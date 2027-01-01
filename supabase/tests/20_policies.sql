\set ALICE '11111111-1111-4111-8111-111111111111'
\set BOB   '22222222-2222-4222-8222-222222222222'
\set BOSS  '33333333-3333-4333-8333-333333333333'
\set GHOST '44444444-4444-4444-8444-444444444444'

\echo '=================== profiles: who may read whom ==================='

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
select 'T01 alice reads her own profile|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from public.profiles;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
select 'T02 alice reads bob''s profile|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from public.profiles where email='bob@example.com';
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333"}';
select 'T03 admin reads every profile|got='||count(*)||'|want=4|'||case when count(*)=4 then 'PASS' else 'FAIL' end from public.profiles;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"44444444-4444-4444-8444-444444444444"}';
select 'T04 suspended member still reads own profile|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from public.profiles;
rollback;

\echo '--- T05 EXPECT ERROR: anon reads profiles (no grant to anon) ---'
begin; set local role anon; set local request.jwt.claims = '';
select count(*) from public.profiles;
rollback;

\echo '=================== profiles: the column guard ==================='

\echo '--- T06 EXPECT ERROR: alice promotes herself to admin ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
update public.profiles set role='admin' where id='11111111-1111-4111-8111-111111111111';
rollback;

\echo '--- T07 EXPECT ERROR: alice suspends herself ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
update public.profiles set disabled=true where id='11111111-1111-4111-8111-111111111111';
rollback;

\echo '--- T08 EXPECT ERROR: alice rewrites her own created_at ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
update public.profiles set created_at=now() where id='11111111-1111-4111-8111-111111111111';
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (update public.profiles set display_name='앨리스2' where id='11111111-1111-4111-8111-111111111111' returning 1)
select 'T09 alice renames herself|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (update public.profiles set display_name='해킹됨' where id='22222222-2222-4222-8222-222222222222' returning 1)
select 'T10 alice renames bob (policy, not trigger)|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333"}';
with x as (update public.profiles set role='admin' where id='22222222-2222-4222-8222-222222222222' returning 1)
select 'T11 admin promotes bob|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from x;
rollback;

\echo '--- T12 EXPECT ERROR: admin demotes himself ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333"}';
update public.profiles set role='member' where id='33333333-3333-4333-8333-333333333333';
rollback;

\echo '--- T13 EXPECT ERROR: admin suspends himself ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333"}';
update public.profiles set disabled=true where id='33333333-3333-4333-8333-333333333333';
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333"}';
with x as (update public.profiles set disabled=true where id='22222222-2222-4222-8222-222222222222' returning 1)
select 'T14 admin suspends bob|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"44444444-4444-4444-8444-444444444444"}';
with x as (update public.profiles set display_name='돌아왔다' where id='44444444-4444-4444-8444-444444444444' returning 1)
select 'T15 suspended member may still rename self|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from x;
rollback;

\echo '--- T16 EXPECT ERROR: suspended ADMIN loses admin powers (is_admin checks disabled) ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"44444444-4444-4444-8444-444444444444"}';
update public.profiles set role='admin' where id='44444444-4444-4444-8444-444444444444';
rollback;

\echo '=================== designs ==================='

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
select 'T17 alice sees only her designs|got='||count(*)||'|want=2|'||case when count(*)=2 then 'PASS' else 'FAIL' end from public.designs;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333"}';
select 'T18 admin reads all designs|got='||count(*)||'|want=4|'||case when count(*)=4 then 'PASS' else 'FAIL' end from public.designs;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333"}';
with x as (update public.designs set name='관리자가 고침' where id='d-alice-1' returning 1)
select 'T19 admin may NOT write a design|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"44444444-4444-4444-8444-444444444444"}';
select 'T20 suspended member loses own designs|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from public.designs;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"44444444-4444-4444-8444-444444444444"}';
with x as (update public.designs set name='x' where id='d-ghost-1' returning 1)
select 'T21 suspended member cannot write own design|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (insert into public.designs (id, owner, width, height, document) values ('d-new','11111111-1111-4111-8111-111111111111',100,100,'{}'::jsonb) returning 1)
select 'T22 alice inserts her own design|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from x;
rollback;

\echo '--- T23 EXPECT ERROR: alice inserts a design owned by bob ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
insert into public.designs (id, owner, width, height, document) values ('d-forged','22222222-2222-4222-8222-222222222222',100,100,'{}'::jsonb);
rollback;

\echo '--- T24 EXPECT ERROR: alice re-assigns her design to bob ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
update public.designs set owner='22222222-2222-4222-8222-222222222222' where id='d-alice-1';
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (delete from public.designs where id='d-bob-1' returning 1)
select 'T25 alice deletes bob''s design|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from x;
rollback;

\echo '--- T26 EXPECT ERROR: visibility outside the constraint ---'
begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
update public.designs set visibility='public' where id='d-alice-1';
rollback;

\echo '=================== share links: the anon path ==================='

\echo '--- T27 anon reads a PRIVATE design (does is_admin/is_disabled blow up for anon?) ---'
begin; set local role anon; set local request.jwt.claims = '';
select 'T27 anon reads private design|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from public.designs where id='d-alice-1';
rollback;

begin;
  set local role postgres;
  update public.designs set visibility='link' where id='d-alice-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T28 anon reads a published design|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from public.designs where id='d-alice-1';
rollback;

begin;
  set local role postgres;
  update public.designs set visibility='link' where id='d-alice-1';
  set local role anon; set local request.jwt.claims = '';
  select 'T29 published row does not expose the neighbours|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from public.designs;
rollback;

\echo '--- T30 EXPECT ERROR: anon writes a design ---'
begin; set local role anon; set local request.jwt.claims = '';
update public.designs set visibility='link' where id='d-bob-1';
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (update public.designs set visibility='link' where id='d-alice-1' returning 1)
select 'T31 owner publishes her own design|got='||count(*)||'|want=1|'||case when count(*)=1 then 'PASS' else 'FAIL' end from x;
rollback;

begin; set local role authenticated; set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';
with x as (update public.designs set visibility='link' where id='d-bob-1' returning 1)
select 'T32 alice publishes bob''s design|got='||count(*)||'|want=0|'||case when count(*)=0 then 'PASS' else 'FAIL' end from x;
rollback;
