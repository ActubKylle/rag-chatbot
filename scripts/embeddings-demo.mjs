// ============================================================
// PHASE 3: See what an "embedding" actually is. (Google Gemini — free)
// Run with:  node --env-file=.env.local scripts/embeddings-demo.mjs
// ============================================================
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// A tiny "knowledge base" — 4 unrelated facts.
const sentences = [
  "The cat stretched out on the warm windowsill in the afternoon sun.",
  "Our refund policy allows customers to return items within 30 days.",
  "Photosynthesis lets green plants turn sunlight into chemical energy.",
  "You can reset your password from the account settings page.",
];

// Notice: this question shares NO keywords with the refund sentence.
const question = "How do I get my money back?";

// Turn any text into a vector (a list of numbers capturing its MEANING).
async function embed(text) {
  const res = await ai.models.embedContent({
    model: "gemini-embedding-001", // Gemini embeddings, free tier
    contents: text,
    config: { outputDimensionality: 768 }, // smaller vector = simpler pgvector later
  });
  return res.embeddings[0].values;
}

// Cosine similarity: how "aligned" two vectors are. 1 = identical meaning.
function cosineSim(a, b) {
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

const qVec = await embed(question);

console.log(`\nQuestion: "${question}"`);
console.log(`→ Its embedding is a list of ${qVec.length} numbers.`);
console.log(
  `→ First 5 of them: [${qVec
    .slice(0, 5)
    .map((n) => n.toFixed(4))
    .join(", ")}, ...]\n`,
);

const scored = [];
for (const s of sentences) {
  const v = await embed(s);
  scored.push({ s, score: cosineSim(qVec, v) });
}
scored.sort((a, b) => b.score - a.score);

console.log("Sentences ranked by MEANING-similarity to the question:\n");
scored.forEach((r, i) => {
  const bar = "█".repeat(Math.max(1, Math.round(r.score * 40)));
  console.log(`${i + 1}. [${r.score.toFixed(3)}] ${bar}`);
  console.log(`        ${r.s}\n`);
});

console.log(
  "👆 The refund sentence wins — even though it shares NO words with the question.",
);
console.log("   That's semantic search. THIS is the engine behind RAG.\n");
