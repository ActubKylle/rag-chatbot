import { createServerClient } from "@supabase/ssr";

// Service-role client: bypasses RLS. Use ONLY in trusted server code
// (e.g. public endpoints that verify a client's public_key themselves).
// Never import this into anything that runs in the browser.
export function createAdminClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: { getAll: () => [], setAll: () => {} },
    },
  );
}
