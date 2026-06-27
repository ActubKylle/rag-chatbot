-- ============================================================
-- PHASE 4: Vector storage + similarity search (the RAG engine)
-- Run this in: Supabase dashboard → SQL Editor → New query → Run
-- ============================================================

-- 1. Enable pgvector — adds the `vector` data type to Postgres.
create extension if not exists vector;

-- 2. Table to hold document CHUNKS + their embeddings.
--    768 = the dimension we used with gemini-embedding-001.
create table if not exists documents (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source     text,                 -- filename / label this chunk came from
  content    text not null,        -- the chunk text
  embedding  vector(768),          -- the chunk's meaning, as 768 numbers
  created_at timestamptz not null default now()
);

-- 3. Same RLS pattern as Phase 2 — each user only sees their own chunks.
alter table documents enable row level security;

create policy "read own documents"
  on documents for select using ( (select auth.uid()) = user_id );
create policy "insert own documents"
  on documents for insert with check ( (select auth.uid()) = user_id );
create policy "delete own documents"
  on documents for delete using ( (select auth.uid()) = user_id );

-- 4. Speed up similarity search with an HNSW index (cosine distance).
create index if not exists documents_embedding_idx
  on documents using hnsw (embedding vector_cosine_ops);

-- 5. The search function: given a question's embedding, return the
--    closest chunks BELONGING TO THE CALLING USER.
--    `<=>` is pgvector's cosine-distance operator (smaller = closer).
create or replace function match_documents (
  query_embedding vector(768),
  match_count int default 5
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
  where d.user_id = (select auth.uid())     -- tenant isolation in the function too
  order by d.embedding <=> query_embedding  -- nearest first
  limit match_count;
$$;
