import { redirect, notFound } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ClientWorkspace from "@/components/ClientWorkspace";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS guarantees these return rows only if the user owns the client.
  const { data: client } = await supabase
    .from("clients")
    .select("id, name, system_prompt, public_key")
    .eq("id", id)
    .single();
  if (!client) notFound();

  const { data: leads } = await supabase
    .from("leads")
    .select("name, email, phone, created_at")
    .eq("client_id", id)
    .order("created_at", { ascending: false });

  const { data: logs } = await supabase
    .from("chat_logs")
    .select("question, answer, created_at")
    .eq("client_id", id)
    .order("created_at", { ascending: false })
    .limit(10);

  // Build the embed snippet using this request's origin.
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const snippet = `<script src="${origin}/widget.js" data-client-key="${client.public_key}"></script>`;

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
          <Link
            href="/clients"
            className="text-sm text-gray-500 hover:text-gray-900"
          >
            ← All clients
          </Link>
        </div>
        <p className="mb-6 text-sm text-gray-500">
          System prompt: <em>{client.system_prompt}</em>
        </p>

        {/* Embed snippet */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-gray-900">
            Embed code
          </h2>
          <p className="mb-3 text-sm text-gray-500">
            The client pastes this one line into their website:
          </p>
          <pre className="overflow-x-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
            {snippet}
          </pre>
        </div>

        <ClientWorkspace clientId={client.id} />

        {/* Leads */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">
            Captured leads
          </h2>
          {!leads || leads.length === 0 ? (
            <p className="text-sm text-gray-400">No leads yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {leads.map((l, i) => (
                <li
                  key={i}
                  className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-gray-800"
                >
                  {l.name || "—"} · {l.email || "—"} · {l.phone || "—"}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Chat logs */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">
            Recent chat logs
          </h2>
          {!logs || logs.length === 0 ? (
            <p className="text-sm text-gray-400">No chats yet.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {logs.map((l, i) => (
                <li key={i} className="border-b border-gray-100 pb-2">
                  <p className="font-medium text-gray-900">Q: {l.question}</p>
                  <p className="text-gray-600">A: {l.answer}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
