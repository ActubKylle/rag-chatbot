import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { corsHeaders } from "@/lib/cors";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  const { publicKey, name, email, phone } = await req.json();
  if (!publicKey || (!email && !phone && !name)) {
    return NextResponse.json(
      { error: "Missing publicKey or lead details" },
      { status: 400, headers: corsHeaders },
    );
  }

  const admin = createAdminClient();
  const { data: client } = await admin
    .from("clients")
    .select("id")
    .eq("public_key", publicKey)
    .single();

  if (!client) {
    return NextResponse.json(
      { error: "Invalid client key" },
      { status: 404, headers: corsHeaders },
    );
  }

  const { error } = await admin
    .from("leads")
    .insert({ client_id: client.id, name, email, phone });
  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500, headers: corsHeaders },
    );
  }

  return NextResponse.json({ ok: true }, { headers: corsHeaders });
}
