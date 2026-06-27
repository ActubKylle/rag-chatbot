"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Note = {
  id: string;
  content: string;
  created_at: string;
};

export default function NotesPanel() {
  const supabase = createClient();
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  // Load notes. Note: NO ".eq('user_id', ...)" filter here on purpose —
  // RLS makes the database return only THIS user's rows automatically.
  async function loadNotes() {
    const { data, error } = await supabase
      .from("notes")
      .select("id, content, created_at")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setNotes(data ?? []);
  }

  useEffect(() => {
    loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addNote() {
    if (!text.trim()) return;
    setError("");
    // We don't send user_id — the column defaults to auth.uid() in the DB.
    const { error } = await supabase.from("notes").insert({ content: text });
    if (error) {
      setError(error.message);
      return;
    }
    setText("");
    loadNotes();
  }

  async function deleteNote(id: string) {
    const { error } = await supabase.from("notes").delete().eq("id", id);
    if (error) setError(error.message);
    else loadNotes();
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-semibold text-gray-900">
        My Notes (RLS demo)
      </h2>
      <p className="mb-4 text-sm text-gray-500">
        Only you can see these. Log in as a different user to prove isolation.
      </p>

      <div className="mb-4 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addNote()}
          placeholder="Write a note…"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-900 focus:outline-none"
        />
        <button
          onClick={addNote}
          className="rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700"
        >
          Add
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-red-600">❌ {error}</p>}

      {notes.length === 0 ? (
        <p className="text-sm text-gray-400">No notes yet.</p>
      ) : (
        <ul className="space-y-2">
          {notes.map((n) => (
            <li
              key={n.id}
              className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
            >
              <span className="text-gray-800">{n.content}</span>
              <button
                onClick={() => deleteNote(n.id)}
                className="text-sm text-gray-400 hover:text-red-600"
              >
                delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
