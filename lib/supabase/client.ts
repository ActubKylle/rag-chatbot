import { createBrowserClient } from "@supabase/ssr";

// Use this in Client Components ("use client").
// It only ever sees the ANON key — safe to ship to the browser.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
