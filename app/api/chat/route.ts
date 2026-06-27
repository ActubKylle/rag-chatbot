import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { embed, generateAnswer } from "@/lib/gemini";

type Match = { content: string; source: string; similarity: number };

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { clientId, question } = await req.json();
  if (!clientId) {
    return NextResponse.json({ error: "Missing clientId" }, { status: 400 });
  }
  if (!question?.trim()) {
    return NextResponse.json({ error: "No question" }, { status: 400 });
  }

  // Load this client's custom system prompt (RLS ensures it's the user's own).
  const { data: client } = await supabase
    .from("clients")
    .select("system_prompt")
    .eq("id", clientId)
    .single();

  // 1. RETRIEVE: embed the question, find the closest chunks for THIS client.
  const queryEmbedding = await embed(question);
  const { data: matches, error } = await supabase.rpc("match_documents", {
    query_embedding: queryEmbedding,
    filter_client_id: clientId,
    match_count: 5,
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // 2. AUGMENT: stitch the retrieved chunks into a context block.
  const context =
    (matches as Match[])?.map((m) => m.content).join("\n---\n") ||
    "No documents found.";

  // 3. GENERATE: answer using the client's persona + retrieved context.
  const answer = await generateAnswer(
    question,
    context,
    client?.system_prompt,
  );

  return NextResponse.json({ answer, sources: matches ?? [] });
}
