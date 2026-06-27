import type { SupabaseClient } from "@supabase/supabase-js";
import { embed } from "./gemini";

// Split long text into overlapping chunks so each piece embeds cleanly.
export function chunkText(text: string, size = 1200, overlap = 200): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + size).trim());
    i += size - overlap;
  }
  return chunks.filter((c) => c.length > 0);
}

// Shared pipeline: chunk -> embed each -> store, all tagged to one client.
// Used by both the paste-text route and the Firecrawl scrape route.
export async function ingestText(
  supabase: SupabaseClient,
  clientId: string,
  source: string,
  text: string,
): Promise<number> {
  const chunks = chunkText(text);
  const rows = [];
  for (const content of chunks) {
    const embedding = await embed(content);
    rows.push({ client_id: clientId, source, content, embedding });
  }
  const { error } = await supabase.from("documents").insert(rows);
  if (error) throw new Error(error.message);
  return rows.length;
}
