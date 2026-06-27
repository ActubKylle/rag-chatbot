import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ingestText } from "@/lib/ingestText";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { clientId, url } = await req.json();
  if (!clientId) {
    return NextResponse.json({ error: "Missing clientId" }, { status: 400 });
  }
  if (!url?.trim()) {
    return NextResponse.json({ error: "No URL provided" }, { status: 400 });
  }

  // 1. Ask Firecrawl to fetch the page and return clean Markdown.
  const fcRes = await fetch("https://api.firecrawl.dev/v1/scrape", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, formats: ["markdown"] }),
  });

  const fcData = await fcRes.json();
  if (!fcRes.ok || !fcData?.data?.markdown) {
    return NextResponse.json(
      { error: fcData?.error || "Firecrawl could not scrape that URL" },
      { status: 502 },
    );
  }

  const markdown: string = fcData.data.markdown;

  // 2. Same chunk -> embed -> store pipeline, tagged with the source URL.
  try {
    const inserted = await ingestText(supabase, clientId, url, markdown);
    return NextResponse.json({ inserted, chars: markdown.length });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ingest failed" },
      { status: 500 },
    );
  }
}
