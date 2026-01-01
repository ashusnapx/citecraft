export interface AIProvider {
  generateResponse(prompt: string): Promise<string>;
  providerName: string;
}

export type AIProviderConfig = {
  apiKey?: string;
  model?: string;
};
