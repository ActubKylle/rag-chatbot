-- ============================================================
-- PHASE 2: Row Level Security demo
-- Run this in: Supabase dashboard → SQL Editor → New query → Run
-- ============================================================

-- 1. A simple per-user table.
--    user_id defaults to auth.uid() so inserts auto-tag the owner.
create table if not exists notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content    text not null,
  created_at timestamptz not null default now()
);

-- 2. Turn ON Row Level Security.
--    The moment this runs, the table is DENY-ALL until policies exist.
alter table notes enable row level security;

-- 3. Policies: each user may only touch their OWN rows.
--    (select auth.uid()) is the performant form — Postgres caches it per query.

create policy "read own notes"
  on notes for select
  using ( (select auth.uid()) = user_id );

create policy "insert own notes"
  on notes for insert
  with check ( (select auth.uid()) = user_id );

create policy "update own notes"
  on notes for update
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

create policy "delete own notes"
  on notes for delete
  using ( (select auth.uid()) = user_id );

-- ✅ Done. Two different logged-in users will now NEVER see each other's notes,
--    even though they share the same public (publishable) API key.


