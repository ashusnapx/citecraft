import { AIProvider } from "./types";
import { GeminiProvider } from "./gemini";

export function createAIProvider(): AIProvider {
  const providerType = process.env.AI_PROVIDER || "GEMINI";

  if (providerType === "GEMINI") {
    return new GeminiProvider({
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL,
    });
  }

  // Future: Add OLLAMA or GROQ here
  // if (providerType === 'GROQ') ...

  throw new Error(`Unsupported AI Provider: ${providerType}`);
}
