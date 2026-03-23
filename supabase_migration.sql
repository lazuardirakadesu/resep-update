-- =========================================================
-- RESEP MARKETPLACE - FULL LATEST SUPABASE SQL
-- =========================================================

create extension if not exists pgcrypto;

-- =========================================================
-- HELPER: updated_at
-- =========================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- PROFILES
-- =========================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  email text,
  bio text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  is_banned boolean not null default false,
  banned_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_username on public.profiles (lower(username));
create index if not exists idx_profiles_email on public.profiles (lower(email));
create index if not exists idx_profiles_role on public.profiles (role);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

-- =========================================================
-- WALLETS
-- =========================================================
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  coins integer not null default 100 check (coins >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_wallets_user_id on public.wallets (user_id);

drop trigger if exists trg_wallets_updated_at on public.wallets;
create trigger trg_wallets_updated_at
before update on public.wallets
for each row
execute function public.set_updated_at();

-- =========================================================
-- RECIPES
-- =========================================================
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  image_url text,
  price numeric(12,2) not null default 0,
  coin_price integer not null default 0 check (coin_price >= 0),
  average_rating numeric(3,2) not null default 0,
  ratings_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_recipes_user_id on public.recipes (user_id);
create index if not exists idx_recipes_created_at on public.recipes (created_at desc);

drop trigger if exists trg_recipes_updated_at on public.recipes;
create trigger trg_recipes_updated_at
before update on public.recipes
for each row
execute function public.set_updated_at();

-- =========================================================
-- INGREDIENTS
-- =========================================================
create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  name text not null,
  quantity text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_ingredients_recipe_id on public.ingredients (recipe_id);

-- =========================================================
-- RECIPE STEPS
-- =========================================================
create table if not exists public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  step_number integer not null check (step_number > 0),
  instruction text not null,
  created_at timestamptz not null default now(),
  unique (recipe_id, step_number)
);

create index if not exists idx_recipe_steps_recipe_id on public.recipe_steps (recipe_id);

-- =========================================================
-- BOOKMARKS
-- =========================================================
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, recipe_id)
);

create index if not exists idx_bookmarks_user_id on public.bookmarks (user_id);
create index if not exists idx_bookmarks_recipe_id on public.bookmarks (recipe_id);

-- =========================================================
-- RATINGS
-- =========================================================
create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, recipe_id)
);

create index if not exists idx_ratings_user_id on public.ratings (user_id);
create index if not exists idx_ratings_recipe_id on public.ratings (recipe_id);

drop trigger if exists trg_ratings_updated_at on public.ratings;
create trigger trg_ratings_updated_at
before update on public.ratings
for each row
execute function public.set_updated_at();

-- =========================================================
-- COMMENTS
-- =========================================================
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  comment text not null check (char_length(trim(comment)) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_comments_recipe_id on public.comments (recipe_id);
create index if not exists idx_comments_user_id on public.comments (user_id);
create index if not exists idx_comments_created_at on public.comments (created_at desc);

drop trigger if exists trg_comments_updated_at on public.comments;
create trigger trg_comments_updated_at
before update on public.comments
for each row
execute function public.set_updated_at();

-- =========================================================
-- RECIPE UNLOCKS
-- =========================================================
create table if not exists public.recipe_unlocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  coins_spent integer not null default 0 check (coins_spent >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, recipe_id)
);

create index if not exists idx_recipe_unlocks_user_id on public.recipe_unlocks (user_id);
create index if not exists idx_recipe_unlocks_recipe_id on public.recipe_unlocks (recipe_id);

-- =========================================================
-- AUTO CREATE PROFILE + WALLET ON SIGNUP
-- =========================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
begin
  v_username := lower(trim(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))));

  insert into public.profiles (
    id,
    username,
    email,
    role,
    is_banned
  )
  values (
    new.id,
    v_username,
    new.email,
    'user',
    false
  )
  on conflict (id) do update
    set email = excluded.email,
        username = coalesce(public.profiles.username, excluded.username);

  insert into public.wallets (user_id, coins)
  values (new.id, 100)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- =========================================================
-- SYNC EMAIL IF AUTH EMAIL CHANGES
-- =========================================================
create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set email = new.email
  where id = new.id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_updated_sync_email on auth.users;
create trigger on_auth_user_updated_sync_email
after update of email on auth.users
for each row
execute function public.sync_profile_email();

-- =========================================================
-- ADMIN HELPER
-- =========================================================
create or replace function public.is_admin(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = coalesce(p_user_id, auth.uid())
      and role = 'admin'
  );
$$;

grant execute on function public.is_admin(uuid) to anon, authenticated;

-- =========================================================
-- USERNAME CHECK RPC
-- IMPORTANT: param name = username_input
-- =========================================================
drop function if exists public.is_username_available(text);

create function public.is_username_available(username_input text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1
    from public.profiles
    where lower(coalesce(username, '')) = lower(trim(username_input))
  );
$$;

grant usage on schema public to anon, authenticated;
grant execute on function public.is_username_available(text) to anon, authenticated;

-- =========================================================
-- LOGIN HELPER: username/email -> email
-- IMPORTANT: param name = login_input
-- =========================================================
create or replace function public.get_login_email(login_input text)
returns table(email text)
language sql
stable
security definer
set search_path = public
as $$
  select p.email
  from public.profiles p
  where lower(coalesce(p.email, '')) = lower(trim(login_input))
     or lower(coalesce(p.username, '')) = lower(trim(login_input))
  limit 1;
$$;

grant execute on function public.get_login_email(text) to anon, authenticated;

-- =========================================================
-- RATING HELPERS
-- =========================================================
create or replace function public.refresh_recipe_rating(p_recipe_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_avg numeric(3,2);
  v_count integer;
begin
  select
    coalesce(round(avg(r.rating)::numeric, 2), 0),
    coalesce(count(*), 0)
  into v_avg, v_count
  from public.ratings r
  where r.recipe_id = p_recipe_id;

  update public.recipes
  set average_rating = v_avg,
      ratings_count = v_count
  where id = p_recipe_id;
end;
$$;

create or replace function public.upsert_recipe_rating(
  p_recipe_id uuid,
  p_rating integer
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    return json_build_object('success', false, 'message', 'Unauthorized');
  end if;

  if p_rating < 1 or p_rating > 5 then
    return json_build_object('success', false, 'message', 'Rating harus 1 sampai 5');
  end if;

  insert into public.ratings (user_id, recipe_id, rating)
  values (v_user_id, p_recipe_id, p_rating)
  on conflict (user_id, recipe_id)
  do update set
    rating = excluded.rating,
    updated_at = now();

  perform public.refresh_recipe_rating(p_recipe_id);

  return json_build_object('success', true, 'message', 'Rating berhasil disimpan');
end;
$$;

grant execute on function public.upsert_recipe_rating(uuid, integer) to authenticated;

create or replace function public.handle_rating_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_recipe_rating(old.recipe_id);
    return old;
  else
    perform public.refresh_recipe_rating(new.recipe_id);
    return new;
  end if;
end;
$$;

drop trigger if exists trg_ratings_after_change on public.ratings;
create trigger trg_ratings_after_change
after insert or update or delete on public.ratings
for each row
execute function public.handle_rating_change();

-- =========================================================
-- BUY RECIPE WITH COINS
-- =========================================================
create or replace function public.buy_recipe_with_coins(target_recipe_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_recipe public.recipes%rowtype;
  v_wallet public.wallets%rowtype;
  v_already_unlocked boolean;
  v_price integer;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    return json_build_object('success', false, 'message', 'Unauthorized');
  end if;

  select *
  into v_recipe
  from public.recipes
  where id = target_recipe_id;

  if not found then
    return json_build_object('success', false, 'message', 'Resep tidak ditemukan');
  end if;

  if v_recipe.user_id = v_user_id then
    return json_build_object('success', true, 'message', 'Ini resep milikmu sendiri');
  end if;

  v_price := coalesce(v_recipe.coin_price, 0);

  if v_price <= 0 then
    return json_build_object('success', true, 'message', 'Resep ini gratis');
  end if;

  select exists(
    select 1
    from public.recipe_unlocks
    where user_id = v_user_id
      and recipe_id = target_recipe_id
  ) into v_already_unlocked;

  if v_already_unlocked then
    return json_build_object('success', true, 'message', 'Resep sudah pernah di-unlock');
  end if;

  select *
  into v_wallet
  from public.wallets
  where user_id = v_user_id
  for update;

  if not found then
    insert into public.wallets (user_id, coins)
    values (v_user_id, 100)
    returning * into v_wallet;
  end if;

  if v_wallet.coins < v_price then
    return json_build_object('success', false, 'message', 'Coin tidak cukup');
  end if;

  update public.wallets
  set coins = coins - v_price,
      updated_at = now()
  where user_id = v_user_id;

  insert into public.recipe_unlocks (user_id, recipe_id, coins_spent)
  values (v_user_id, target_recipe_id, v_price)
  on conflict (user_id, recipe_id) do nothing;

  return json_build_object('success', true, 'message', 'Berhasil unlock resep');
end;
$$;

grant execute on function public.buy_recipe_with_coins(uuid) to authenticated;

-- =========================================================
-- ENABLE RLS
-- =========================================================
alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.recipes enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.bookmarks enable row level security;
alter table public.ratings enable row level security;
alter table public.comments enable row level security;
alter table public.recipe_unlocks enable row level security;

-- =========================================================
-- DROP OLD POLICIES
-- =========================================================
drop policy if exists "profiles_select_public" on public.profiles;
drop policy if exists "profiles_insert_self" on public.profiles;
drop policy if exists "profiles_update_self" on public.profiles;
drop policy if exists "profiles_admin_all" on public.profiles;

drop policy if exists "wallets_select_self" on public.wallets;
drop policy if exists "wallets_insert_self" on public.wallets;
drop policy if exists "wallets_update_self" on public.wallets;
drop policy if exists "wallets_admin_all" on public.wallets;

drop policy if exists "recipes_select_public" on public.recipes;
drop policy if exists "recipes_insert_authenticated" on public.recipes;
drop policy if exists "recipes_update_owner" on public.recipes;
drop policy if exists "recipes_delete_owner" on public.recipes;
drop policy if exists "recipes_admin_all" on public.recipes;

drop policy if exists "ingredients_select_public" on public.ingredients;
drop policy if exists "ingredients_insert_owner" on public.ingredients;
drop policy if exists "ingredients_update_owner" on public.ingredients;
drop policy if exists "ingredients_delete_owner" on public.ingredients;
drop policy if exists "ingredients_admin_all" on public.ingredients;

drop policy if exists "recipe_steps_select_public" on public.recipe_steps;
drop policy if exists "recipe_steps_insert_owner" on public.recipe_steps;
drop policy if exists "recipe_steps_update_owner" on public.recipe_steps;
drop policy if exists "recipe_steps_delete_owner" on public.recipe_steps;
drop policy if exists "recipe_steps_admin_all" on public.recipe_steps;

drop policy if exists "bookmarks_select_self" on public.bookmarks;
drop policy if exists "bookmarks_insert_self" on public.bookmarks;
drop policy if exists "bookmarks_delete_self" on public.bookmarks;
drop policy if exists "bookmarks_admin_all" on public.bookmarks;

drop policy if exists "ratings_select_public" on public.ratings;
drop policy if exists "ratings_insert_self" on public.ratings;
drop policy if exists "ratings_update_self" on public.ratings;
drop policy if exists "ratings_delete_self" on public.ratings;
drop policy if exists "ratings_admin_all" on public.ratings;

drop policy if exists "comments_select_public" on public.comments;
drop policy if exists "comments_insert_self" on public.comments;
drop policy if exists "comments_update_self" on public.comments;
drop policy if exists "comments_delete_self" on public.comments;
drop policy if exists "comments_admin_all" on public.comments;

drop policy if exists "recipe_unlocks_select_self" on public.recipe_unlocks;
drop policy if exists "recipe_unlocks_insert_self" on public.recipe_unlocks;
drop policy if exists "recipe_unlocks_admin_all" on public.recipe_unlocks;

-- =========================================================
-- POLICIES: PROFILES
-- =========================================================
create policy "profiles_select_public"
on public.profiles
for select
to anon, authenticated
using (true);

create policy "profiles_insert_self"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "profiles_update_self"
on public.profiles
for update
to authenticated
using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

create policy "profiles_admin_all"
on public.profiles
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- POLICIES: WALLETS
-- =========================================================
create policy "wallets_select_self"
on public.wallets
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "wallets_insert_self"
on public.wallets
for insert
to authenticated
with check (auth.uid() = user_id or public.is_admin());

create policy "wallets_update_self"
on public.wallets
for update
to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "wallets_admin_all"
on public.wallets
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- POLICIES: RECIPES
-- =========================================================
create policy "recipes_select_public"
on public.recipes
for select
to anon, authenticated
using (true);

create policy "recipes_insert_authenticated"
on public.recipes
for insert
to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and coalesce(p.is_banned, false) = false
  )
);

create policy "recipes_update_owner"
on public.recipes
for update
to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "recipes_delete_owner"
on public.recipes
for delete
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "recipes_admin_all"
on public.recipes
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- POLICIES: INGREDIENTS
-- =========================================================
create policy "ingredients_select_public"
on public.ingredients
for select
to anon, authenticated
using (true);

create policy "ingredients_insert_owner"
on public.ingredients
for insert
to authenticated
with check (
  public.is_admin()
  or exists (
    select 1
    from public.recipes r
    where r.id = recipe_id
      and r.user_id = auth.uid()
  )
);

create policy "ingredients_update_owner"
on public.ingredients
for update
to authenticated
using (
  public.is_admin()
  or exists (
    select 1
    from public.recipes r
    where r.id = ingredients.recipe_id
      and r.user_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1
    from public.recipes r
    where r.id = ingredients.recipe_id
      and r.user_id = auth.uid()
  )
);

create policy "ingredients_delete_owner"
on public.ingredients
for delete
to authenticated
using (
  public.is_admin()
  or exists (
    select 1
    from public.recipes r
    where r.id = ingredients.recipe_id
      and r.user_id = auth.uid()
  )
);

create policy "ingredients_admin_all"
on public.ingredients
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- POLICIES: RECIPE STEPS
-- =========================================================
create policy "recipe_steps_select_public"
on public.recipe_steps
for select
to anon, authenticated
using (true);

create policy "recipe_steps_insert_owner"
on public.recipe_steps
for insert
to authenticated
with check (
  public.is_admin()
  or exists (
    select 1
    from public.recipes r
    where r.id = recipe_id
      and r.user_id = auth.uid()
  )
);

create policy "recipe_steps_update_owner"
on public.recipe_steps
for update
to authenticated
using (
  public.is_admin()
  or exists (
    select 1
    from public.recipes r
    where r.id = recipe_steps.recipe_id
      and r.user_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1
    from public.recipes r
    where r.id = recipe_steps.recipe_id
      and r.user_id = auth.uid()
  )
);

create policy "recipe_steps_delete_owner"
on public.recipe_steps
for delete
to authenticated
using (
  public.is_admin()
  or exists (
    select 1
    from public.recipes r
    where r.id = recipe_steps.recipe_id
      and r.user_id = auth.uid()
  )
);

create policy "recipe_steps_admin_all"
on public.recipe_steps
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- POLICIES: BOOKMARKS
-- =========================================================
create policy "bookmarks_select_self"
on public.bookmarks
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "bookmarks_insert_self"
on public.bookmarks
for insert
to authenticated
with check (auth.uid() = user_id or public.is_admin());

create policy "bookmarks_delete_self"
on public.bookmarks
for delete
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "bookmarks_admin_all"
on public.bookmarks
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- POLICIES: RATINGS
-- =========================================================
create policy "ratings_select_public"
on public.ratings
for select
to anon, authenticated
using (true);

create policy "ratings_insert_self"
on public.ratings
for insert
to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and coalesce(p.is_banned, false) = false
  )
);

create policy "ratings_update_self"
on public.ratings
for update
to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "ratings_delete_self"
on public.ratings
for delete
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "ratings_admin_all"
on public.ratings
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- POLICIES: COMMENTS
-- =========================================================
create policy "comments_select_public"
on public.comments
for select
to anon, authenticated
using (true);

create policy "comments_insert_self"
on public.comments
for insert
to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and coalesce(p.is_banned, false) = false
  )
);

create policy "comments_update_self"
on public.comments
for update
to authenticated
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "comments_delete_self"
on public.comments
for delete
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "comments_admin_all"
on public.comments
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- POLICIES: RECIPE UNLOCKS
-- =========================================================
create policy "recipe_unlocks_select_self"
on public.recipe_unlocks
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

create policy "recipe_unlocks_insert_self"
on public.recipe_unlocks
for insert
to authenticated
with check (auth.uid() = user_id or public.is_admin());

create policy "recipe_unlocks_admin_all"
on public.recipe_unlocks
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- STORAGE BUCKETS
-- =========================================================
insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('recipes', 'recipes', true)
on conflict (id) do nothing;

drop policy if exists "avatars_public_read" on storage.objects;
drop policy if exists "avatars_auth_upload" on storage.objects;
drop policy if exists "avatars_owner_update" on storage.objects;
drop policy if exists "avatars_owner_delete" on storage.objects;

drop policy if exists "recipes_public_read" on storage.objects;
drop policy if exists "recipes_auth_upload" on storage.objects;
drop policy if exists "recipes_owner_update" on storage.objects;
drop policy if exists "recipes_owner_delete" on storage.objects;

create policy "avatars_public_read"
on storage.objects
for select
to public
using (bucket_id = 'avatars');

create policy "avatars_auth_upload"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'avatars');

create policy "avatars_owner_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'avatars' and owner = auth.uid())
with check (bucket_id = 'avatars' and owner = auth.uid());

create policy "avatars_owner_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'avatars' and owner = auth.uid());

create policy "recipes_public_read"
on storage.objects
for select
to public
using (bucket_id = 'recipes');

create policy "recipes_auth_upload"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'recipes');

create policy "recipes_owner_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'recipes' and owner = auth.uid())
with check (bucket_id = 'recipes' and owner = auth.uid());

create policy "recipes_owner_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'recipes' and owner = auth.uid());

-- =========================================================
-- BACKFILL OLD USERS
-- =========================================================
insert into public.profiles (id, username, email, role, is_banned)
select
  u.id,
  lower(split_part(u.email, '@', 1)),
  u.email,
  'user',
  false
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

insert into public.wallets (user_id, coins)
select
  p.id,
  100
from public.profiles p
left join public.wallets w on w.user_id = p.id
where w.user_id is null
on conflict (user_id) do nothing;

-- =========================================================
-- IMPORTANT: RELOAD POSTGREST SCHEMA CACHE
-- =========================================================
notify pgrst, 'reload schema';