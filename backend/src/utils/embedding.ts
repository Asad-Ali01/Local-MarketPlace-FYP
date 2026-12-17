import "dotenv/config"

import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing");
}

// Create one client and reuse it.
const ai = new GoogleGenAI({ apiKey });

export const generateEmbedding = async (
  text: string
): Promise<number[]> => {
  if (!text.trim()) {
    throw new Error("Text cannot be empty");
  }

  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
  });

  const embedding = response.embeddings?.[0]?.values;

  if (!embedding) {
    throw new Error("Failed to generate embedding");
  }

  return Array.from(embedding);
};
