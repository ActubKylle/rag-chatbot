import { GoogleGenAI } from "@google/genai";

// Server-only: this uses GEMINI_API_KEY which must never reach the browser.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// Text -> 768-number vector (same settings as the Phase 3 demo).
export async function embed(text: string): Promise<number[]> {
  const res = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: { outputDimensionality: 768 },
  });
  return res.embeddings![0].values!;
}

// The "Generation" in Retrieval-Augmented Generation.
// systemPrompt lets each client give their bot a distinct role/personality.
export async function generateAnswer(
  question: string,
  context: string,
  systemPrompt = "You are a helpful customer support assistant.",
): Promise<string> {
  const prompt = `${systemPrompt}

Answer questions about the business using only the information provided below.

Information:
${context}

Instructions:
- Answer using the information above. Wording may differ from the question — use your understanding to match meaning, and make reasonable inferences the information supports.
- Only if the information contains nothing relevant to the question, reply exactly: "I don't have that information."
- Be concise and friendly.

Question: ${question}
Answer:`;

  const res = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });
  return res.text ?? "";
}
