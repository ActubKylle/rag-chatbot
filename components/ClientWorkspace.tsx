"use client";

import { useState } from "react";

type Message = { role: "user" | "bot"; text: string };

export default function ClientWorkspace({ clientId }: { clientId: string }) {
  const [docText, setDocText] = useState("");
  const [source, setSource] = useState("");
  const [ingesting, setIngesting] = useState(false);
  const [ingestMsg, setIngestMsg] = useState("");

  const [url, setUrl] = useState("");
  const [scraping, setScraping] = useState(false);
  const [scrapeMsg, setScrapeMsg] = useState("");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [asking, setAsking] = useState(false);

  async function scrape() {
    if (!url.trim()) return;
    setScraping(true);
    setScrapeMsg("");
    const res = await fetch("/api/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, url }),
    });
    const data = await res.json();
    setScraping(false);
    if (!res.ok) {
      setScrapeMsg(`❌ ${data.error}`);
      return;
    }
    setScrapeMsg(`✅ Scraped & stored ${data.inserted} chunk(s) from the page.`);
    setUrl("");
  }

  async function ingest() {
    if (!docText.trim()) return;
    setIngesting(true);
    setIngestMsg("");
    const res = await fetch("/api/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, source, text: docText }),
    });
    const data = await res.json();
    setIngesting(false);
    if (!res.ok) {
      setIngestMsg(`❌ ${data.error}`);
      return;
    }
    setIngestMsg(`✅ Stored ${data.inserted} chunk(s).`);
    setDocText("");
  }

  async function ask() {
    if (!question.trim()) return;
    const q = question;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setQuestion("");
    setAsking(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, question: q }),
    });
    const data = await res.json();
    setAsking(false);
    setMessages((m) => [
      ...m,
      { role: "bot", text: res.ok ? data.answer : `❌ ${data.error}` },
    ]);
  }

  return (
    <div className="space-y-6">
      {/* Add knowledge */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          Knowledge base
        </h2>
        <input
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="Label (e.g. 'Company FAQ')"
          className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-900 focus:outline-none"
        />
        <textarea
          value={docText}
          onChange={(e) => setDocText(e.target.value)}
          placeholder="Paste any text — FAQ, policy, product info…"
          rows={5}
          className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-900 focus:outline-none"
        />
        <button
          onClick={ingest}
          disabled={ingesting}
          className="rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {ingesting ? "Embedding…" : "Add to knowledge base"}
        </button>
        {ingestMsg && <p className="mt-3 text-sm text-gray-700">{ingestMsg}</p>}
      </div>

      {/* Scrape a website (Firecrawl) */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          …or scrape a website
        </h2>
        <div className="flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-900 focus:outline-none"
          />
          <button
            onClick={scrape}
            disabled={scraping}
            className="rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {scraping ? "Scraping…" : "Scrape"}
          </button>
        </div>
        {scrapeMsg && <p className="mt-3 text-sm text-gray-700">{scrapeMsg}</p>}
      </div>

      {/* Test chat */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          Test this client&apos;s bot
        </h2>
        <div className="mb-4 space-y-3">
          {messages.length === 0 && (
            <p className="text-sm text-gray-400">Ask something below.</p>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={m.role === "user" ? "text-right" : "text-left"}
            >
              <span
                className={
                  "inline-block max-w-[85%] rounded-2xl px-4 py-2 text-sm " +
                  (m.role === "user"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-800")
                }
              >
                {m.text}
              </span>
            </div>
          ))}
          {asking && (
            <div className="text-left">
              <span className="inline-block rounded-2xl bg-gray-100 px-4 py-2 text-sm text-gray-400">
                Thinking…
              </span>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !asking && ask()}
            placeholder="Ask about this client's docs…"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-900 focus:outline-none"
          />
          <button
            onClick={ask}
            disabled={asking}
            className="rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
