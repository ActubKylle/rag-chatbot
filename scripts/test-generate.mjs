// Debug: does generation answer correctly when given the FULL context?
// Run: node --env-file=.env.local scripts/test-generate.mjs
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const context = `Acme Coffee ships orders within 2 business days. We offer free
shipping on orders over $50. Our beans are roasted in small batches
in Cebu. Customers can return unopened bags within 30 days for a
full refund. We are open Monday to Saturday, 8am to 6pm.`;

const questions = [
  "How long until my order arrives?",
  "Can I get my money back?",
  "What is Acme Coffee?",
  "Do you sell tea?",
];

for (const question of questions) {
  const prompt = `You are a helpful assistant answering questions about a business, using the information provided below.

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
  console.log(`Q: ${question}`);
  console.log(`A: ${res.text}\n`);
}
