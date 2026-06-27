-- ============================================================
-- PHASE 5: Multi-tenancy — one isolated chatbot per client.
-- Run in: Supabase dashboard → SQL Editor → New query → Run
-- ============================================================

-- 1. A "client" = one business you build a bot for.
--    owner_id = the admin (you) who manages it.
--    public_key = a public token the embeddable widget will use (Phase 7).
create table if not exists clients (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name          text not null,
  system_prompt text not null default 'You are a helpful customer support assistant.',
  public_key    text not null unique default encode(gen_random_bytes(16), 'hex'),
  created_at    timestamptz not null default now()
);

alter table clients enable row level security;

-- Admins manage only their own clients.
create policy "owner manages clients" on clients
  for all
  using ( (select auth.uid()) = owner_id )
  with check ( (select auth.uid()) = owner_id );

-- 2. Scope documents to a client. Each chunk now belongs to one client.
alter table documents
  add column if not exists client_id uuid references clients(id) on delete cascade;

create index if not exists documents_client_idx on documents (client_id);

-- 3. Replace match_documents so it ALSO filters by client.
--    (Different argument list = a new function, so drop the old one first.)
drop function if exists match_documents(vector, int);

create or replace function match_documents (
  query_embedding  vector(768),
  filter_client_id uuid,
  match_count      int default 5
)
returns table (id uuid, content text, source text, similarity float)
language sql stable
as $$
  select
    d.id,
    d.content,
    d.source,
    1 - (d.embedding <=> query_embedding) as similarity
  from documents d
  where d.user_id   = (select auth.uid())   -- still tenant-isolated by user
    and d.client_id = filter_client_id       -- AND scoped to this client
  order by d.embedding <=> query_embedding
  limit match_count;
$$;
