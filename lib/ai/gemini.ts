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
      console.log(
        "DEBUG: Requesting Google Generative AI Model: gemini-2.5-flash-lite"
      );
      const model = this.client.getGenerativeModel({
        model: "gemini-2.5-flash-lite",
      });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Gemini Generation Error:", error);
      throw error;
    }
  }
}
