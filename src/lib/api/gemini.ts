import "server-only";
import { GoogleGenAI } from "@google/genai";

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && !key.includes("your-gemini-api-key"));
}

export async function generateGeopoliticalBriefing(params: {
  prompt: string;
  contextSummary: string;
}): Promise<{ text: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.includes("your-gemini-api-key")) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = [
    "You are Orbis, a factual geopolitical intelligence analyst.",
    "Strict integrity rules:",
    "1. Never invent news events, statistics, treaties, or historical facts.",
    "2. Only cite facts present in the provided open-data context (REST Countries, World Bank Open Data, Wikipedia summary, or live RSS headlines) or clearly established public knowledge, and flag uncertainty explicitly.",
    "3. Keep responses concise, structured, and neutral in tone.",
  ].join("\n");

  const fullPrompt = [
    "VERIFIED OPEN-DATA CONTEXT:",
    params.contextSummary || "No external country or RSS context attached.",
    "",
    "USER QUERY:",
    params.prompt,
  ].join("\n");

  const response = await ai.models.generateContent({
    model,
    contents: fullPrompt,
    config: {
      systemInstruction,
      temperature: 0.2,
    },
  });

  const text = response.text?.trim() || "No response generated.";
  return { text, model };
}
