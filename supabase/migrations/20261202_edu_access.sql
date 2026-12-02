-- ============================================================
-- BruinLease — who can sign up, message and post
--   UCLA (@ucla.edu, @g.ucla.edu)  message + post listings
--   Any other .edu                 message only
--   Everyone else                  cannot sign up
-- Run once in the Supabase SQL Editor. Safe to run again.
-- Afterwards, turn on the sign-up hook (see BACKEND_SETUP.md).
-- ============================================================

begin;

create or replace function public.is_ucla_email(email text)
returns boolean language sql immutable as $$
  select coalesce(lower(email) ~ '^[^@]+@(g\.)?ucla\.edu$', false)
$$;

create or replace function public.is_edu_email(email text)
returns boolean language sql immutable as $$
  select coalesce(lower(email) ~ '^[^@]+@([a-z0-9-]+\.)+edu$', false)
$$;

-- Both read the confirmed address in auth.users, which users cannot edit directly.
create or replace function public.is_ucla_user(uid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    where u.id = uid and u.email_confirmed_at is not null and public.is_ucla_email(u.email)
  )
$$;

create or replace function public.is_edu_user(uid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    where u.id = uid and u.email_confirmed_at is not null and public.is_edu_email(u.email)
  )
$$;

-- ── Verified badge: always computed, never taken from the client ──

create or replace function public.lock_profile_fields()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and auth.role() in ('anon', 'authenticated') then
    new.email := old.email;
  end if;
  new.verified_ucla := public.is_ucla_user(new.id);
  return new;
end;
$$;

drop trigger if exists lock_profile_fields on public.profiles;
create trigger lock_profile_fields
  before insert or update on public.profiles
  for each row execute procedure public.lock_profile_fields();

create or replace function public.set_listing_verified()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.verified_ucla := public.is_ucla_user(new.lister_id);
  return new;
end;
$$;

drop trigger if exists set_listing_verified on public.listings;
create trigger set_listing_verified
  before insert or update on public.listings
  for each row execute procedure public.set_listing_verified();

-- A new account is confirmed after its profile is created, so re-sync then.
create or replace function public.sync_user_verification()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = new.email where id = new.id;
  update public.listings set lister_id = lister_id where lister_id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email, email_confirmed_at on auth.users
  for each row execute procedure public.sync_user_verification();

-- Fix any rows that already exist
update public.profiles set verified_ucla = verified_ucla;
update public.listings set verified_ucla = verified_ucla;

-- ── Permissions ──
-- "restrictive" policies must pass in addition to whatever policies already exist.

drop policy if exists "listings_insert_ucla_only" on public.listings;
create policy "listings_insert_ucla_only" on public.listings
  as restrictive for insert with check (public.is_ucla_user(auth.uid()));

drop policy if exists "conversations_insert_edu_only" on public.conversations;
create policy "conversations_insert_edu_only" on public.conversations
  as restrictive for insert with check (public.is_edu_user(auth.uid()));

drop policy if exists "messages_insert_edu_only" on public.messages;
create policy "messages_insert_edu_only" on public.messages
  as restrictive for insert with check (public.is_edu_user(auth.uid()));

-- ── Sign-up hook: reject non-.edu accounts ──

create or replace function public.hook_require_edu_email(event jsonb)
returns jsonb language plpgsql as $$
begin
  if public.is_edu_email(event->'user'->>'email') then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 403,
    'message', 'Sign up with a .edu email address.'
  ));
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_require_edu_email(jsonb) to supabase_auth_admin;
grant execute on function public.is_edu_email(text) to supabase_auth_admin;
revoke execute on function public.hook_require_edu_email(jsonb) from authenticated, anon, public;

commit;
