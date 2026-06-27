import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { embed, generateAnswer } from "@/lib/gemini";
import { corsHeaders } from "@/lib/cors";

type Match = { content: string };

// Browsers send a preflight OPTIONS before a cross-origin JSON POST.
export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  const { publicKey, question } = await req.json();
  if (!publicKey || !question?.trim()) {
    return NextResponse.json(
      { error: "Missing publicKey or question" },
      { status: 400, headers: corsHeaders },
    );
  }

  const admin = createAdminClient();

  // Identify the client by its PUBLIC key (no login involved).
  const { data: client } = await admin
    .from("clients")
    .select("id, system_prompt")
    .eq("public_key", publicKey)
    .single();

  if (!client) {
    return NextResponse.json(
      { error: "Invalid client key" },
      { status: 404, headers: corsHeaders },
    );
  }

  // Retrieve -> augment -> generate, scoped to this client only.
  const queryEmbedding = await embed(question);
  const { data: matches } = await admin.rpc("match_documents_by_client", {
    query_embedding: queryEmbedding,
    filter_client_id: client.id,
    match_count: 5,
  });

  const context =
    (matches as Match[])?.map((m) => m.content).join("\n---\n") ||
    "No documents found.";
  const answer = await generateAnswer(question, context, client.system_prompt);

  // Log the conversation so the client owner can review it.
  await admin
    .from("chat_logs")
    .insert({ client_id: client.id, question, answer });

  return NextResponse.json({ answer }, { headers: corsHeaders });
}
