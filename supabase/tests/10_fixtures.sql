-- Four accounts, created the way GoTrue creates them: a row in auth.users,
-- and the profile arrives from the trigger in 0001.
insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data) values
  ('11111111-1111-4111-8111-111111111111', 'alice@example.com',
   '{"display_name":"앨리스"}'::jsonb, '{"provider":"email"}'::jsonb),
  ('22222222-2222-4222-8222-222222222222', 'bob@example.com',
   '{"full_name":"Bob Builder"}'::jsonb, '{"provider":"google"}'::jsonb),
  ('33333333-3333-4333-8333-333333333333', 'boss@example.com',
   '{}'::jsonb, '{"provider":"kakao"}'::jsonb),
  ('44444444-4444-4444-8444-444444444444', 'ghost@example.com',
   '{"display_name":"유령"}'::jsonb, '{"provider":"email"}'::jsonb);

-- The first administrator, promoted from the SQL editor exactly as the note at
-- the end of 0001 instructs. And one suspended member.
update public.profiles set role = 'admin' where email = 'boss@example.com';
update public.profiles set disabled = true where email = 'ghost@example.com';

insert into public.designs (id, owner, name, width, height, document, visibility, asset_keys) values
  ('d-alice-1', '11111111-1111-4111-8111-111111111111', '앨리스 1', 1080, 1080,
   '{"pages":[]}'::jsonb, 'private', array['k1.png']),
  ('d-alice-2', '11111111-1111-4111-8111-111111111111', '앨리스 2', 1080, 1080,
   '{"pages":[]}'::jsonb, 'private', array['k2.png']),
  ('d-bob-1',   '22222222-2222-4222-8222-222222222222', '밥 1', 1920, 1080,
   '{"pages":[]}'::jsonb, 'private', array['k3.png']),
  ('d-ghost-1', '44444444-4444-4444-8444-444444444444', '유령 1', 800, 600,
   '{"pages":[]}'::jsonb, 'private', array['k4.png']);

insert into storage.objects (bucket_id, name, owner, metadata) values
  ('assets', '11111111-1111-4111-8111-111111111111/k1.png',
   '11111111-1111-4111-8111-111111111111', '{"size":1024}'::jsonb),
  ('assets', '11111111-1111-4111-8111-111111111111/k2.png',
   '11111111-1111-4111-8111-111111111111', '{"size":2048}'::jsonb),
  ('assets', '22222222-2222-4222-8222-222222222222/k3.png',
   '22222222-2222-4222-8222-222222222222', '{"size":4096}'::jsonb),
  ('assets', '44444444-4444-4444-8444-444444444444/k4.png',
   '44444444-4444-4444-8444-444444444444', '{"size":512}'::jsonb),
  -- No folder at all: `(storage.foldername(name))[1]` is NULL for this one.
  ('assets', 'loose.png', null, '{"size":99}'::jsonb);
