import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";
import NotesPanel from "@/components/NotesPanel";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Belt-and-suspenders: middleware already guards this route.
  if (!user) redirect("/login");

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <SignOutButton />
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-gray-700">
            ✅ You are logged in as{" "}
            <span className="font-semibold">{user.email}</span>
          </p>
          <p className="mt-2 text-sm text-gray-500">
            This page is server-rendered and protected.
          </p>
          <a
            href="/clients"
            className="mt-4 inline-block rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
          >
            Open Super-Admin · Clients →
          </a>
        </div>

        <div className="mt-6">
          <NotesPanel />
        </div>
      </div>
    </main>
  );
}
