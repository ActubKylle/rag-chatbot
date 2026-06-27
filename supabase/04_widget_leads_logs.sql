-- ============================================================
-- PHASE 7: Widget support — leads, chat logs, public retrieval.
-- Run in: Supabase dashboard → SQL Editor → New query → Run
-- ============================================================

-- 1. Captured leads (name/email/phone) from website visitors.
create table if not exists leads (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references clients(id) on delete cascade,
  name       text,
  email      text,
  phone      text,
  created_at timestamptz not null default now()
);
alter table leads enable row level security;
-- The client's OWNER can read its leads. (Inserts come from the public
-- endpoint via the service-role key, which bypasses RLS.)
create policy "owner reads leads" on leads
  for select using (
    exists (
      select 1 from clients c
      where c.id = leads.client_id and c.owner_id = (select auth.uid())
    )
  );

-- 2. Chat logs — every question/answer, so the owner can review them.
create table if not exists chat_logs (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references clients(id) on delete cascade,
  question   text,
  answer     text,
  created_at timestamptz not null default now()
);
alter table chat_logs enable row level security;
create policy "owner reads chat_logs" on chat_logs
  for select using (
    exists (
      select 1 from clients c
      where c.id = chat_logs.client_id and c.owner_id = (select auth.uid())
    )
  );

-- 3. Public retrieval: like match_documents but scoped ONLY by client_id
--    (no auth.uid()), because the website visitor isn't logged in.
--    Called server-side with the service-role key after verifying public_key.
create or replace function match_documents_by_client (
  query_embedding  vector(768),
  filter_client_id uuid,
  match_count      int default 5
)
returns table (id uuid, content text, source text, similarity float)
language sql stable
as $$
  select d.id, d.content, d.source,
         1 - (d.embedding <=> query_embedding) as similarity
  from documents d
  where d.client_id = filter_client_id
  order by d.embedding <=> query_embedding
  limit match_count;
$$;
