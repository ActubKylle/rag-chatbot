"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Client = {
  id: string;
  name: string;
  system_prompt: string;
  public_key: string;
};

export default function ClientsManager() {
  const supabase = createClient();
  const [clients, setClients] = useState<Client[]>([]);
  const [name, setName] = useState("");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a friendly customer support assistant for this business.",
  );
  const [error, setError] = useState("");

  async function load() {
    const { data, error } = await supabase
      .from("clients")
      .select("id, name, system_prompt, public_key")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setClients(data ?? []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createClientRow() {
    if (!name.trim()) return;
    setError("");
    // owner_id + public_key are filled by DB defaults.
    const { error } = await supabase
      .from("clients")
      .insert({ name, system_prompt: systemPrompt });
    if (error) {
      setError(error.message);
      return;
    }
    setName("");
    load();
  }

  return (
    <div className="space-y-6">
      {/* Create */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          Create a client
        </h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Client / business name (e.g. Acme Coffee)"
          className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-900 focus:outline-none"
        />
        <textarea
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          rows={3}
          placeholder="System prompt — the bot's role & tone"
          className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-900 focus:outline-none"
        />
        <button
          onClick={createClientRow}
          className="rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700"
        >
          Create client
        </button>
        {error && <p className="mt-3 text-sm text-red-600">❌ {error}</p>}
      </div>

      {/* List */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          Your clients
        </h2>
        {clients.length === 0 ? (
          <p className="text-sm text-gray-400">No clients yet.</p>
        ) : (
          <ul className="space-y-2">
            {clients.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/clients/${c.id}`}
                  className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 hover:bg-gray-100"
                >
                  <span className="font-medium text-gray-900">{c.name}</span>
                  <span className="text-sm text-gray-400">Manage →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
