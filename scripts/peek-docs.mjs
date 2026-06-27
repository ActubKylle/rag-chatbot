// Debug: dump what's actually stored in the documents table.
// Uses the SERVICE ROLE key, which bypasses RLS to see ALL rows.
// Run: node --env-file=.env.local scripts/peek-docs.mjs
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const { data, error } = await supabase
  .from("documents")
  .select("id, source, content, created_at")
  .order("created_at");

if (error) {
  console.error("Error:", error.message);
} else {
  console.log(`\nFound ${data.length} chunk(s):\n`);
  data.forEach((row, i) => {
    console.log(`#${i + 1}  [source: ${row.source}]`);
    console.log(`    "${row.content}"\n`);
  });
}
