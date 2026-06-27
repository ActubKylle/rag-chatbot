import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 p-8 text-center">
      <h1 className="text-3xl font-bold text-gray-900">
        RAG Chatbot — Phase 1
      </h1>
      <p className="max-w-md text-gray-600">
        Next.js + Supabase auth starter. Build up to a full “chat with your
        documents” app, one phase at a time.
      </p>

      {user ? (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-gray-700">
            Logged in as <span className="font-semibold">{user.email}</span>
          </p>
          <Link
            href="/dashboard"
            className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white hover:bg-gray-700"
          >
            Go to dashboard →
          </Link>
        </div>
      ) : (
        <Link
          href="/login"
          className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white hover:bg-gray-700"
        >
          Log in / Sign up →
        </Link>
      )}
    </main>
  );
}
