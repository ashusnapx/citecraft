import { AIProvider, AIProviderConfig } from "./types";
import { GoogleGenerativeAI } from "@google/generative-ai";

export class GeminiProvider implements AIProvider {
  private client: GoogleGenerativeAI;
  private modelName: string;
  public providerName = "GEMINI";

  constructor(config: AIProviderConfig) {
    if (!config.apiKey) {
      throw new Error("GEMINI_API_KEY is required");
    }
    this.client = new GoogleGenerativeAI(config.apiKey);
    this.modelName = config.model || "gemini-1.5-flash";
  }

  async generateResponse(prompt: string): Promise<string> {
    try {
      const model = this.client.getGenerativeModel({ model: this.modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Gemini Generation Error:", error);
      throw error;
    }
  }
}
