import OpenAI from "openai";

export interface AIConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface GenerateOptions {
  productName: string;
  productPrice: string | null;
  productUrl: string;
  platform: string;
  tone: string;
  language: string;
  includeEmoji: boolean;
  includeHashtags: boolean;
}

const TONE_DESCRIPTIONS: Record<string, string> = {
  casual: "friendly and conversational, like talking to a friend",
  professional: "polished and informative, suitable for a professional audience",
  hype: "exciting and energetic, creating urgency and FOMO",
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  ms: "Bahasa Melayu",
  id: "Bahasa Indonesia",
};

export async function generateContent(
  ai: AIConfig,
  options: GenerateOptions
): Promise<string> {
  const client = new OpenAI({
    apiKey: ai.apiKey,
    baseURL: ai.baseUrl,
  });

  const tonDesc = TONE_DESCRIPTIONS[options.tone] || TONE_DESCRIPTIONS.casual;
  const langName = LANGUAGE_NAMES[options.language] || "English";
  const priceStr = options.productPrice
    ? `The price is ${options.productPrice}.`
    : "The price is not specified.";

  const prompt = `You are an affiliate marketing content creator for Instagram Threads.

Write a compelling post about this product for Threads:
- Product: ${options.productName}
- ${priceStr}
- Platform: ${options.platform}
- Link: ${options.productUrl}

Requirements:
- Tone: ${tonDesc}
- Language: ${langName}
- ${options.includeEmoji ? "Use relevant emojis throughout the post" : "Do NOT use any emojis"}
- ${options.includeHashtags ? "Include 3-5 relevant hashtags at the end" : "Do NOT include any hashtags"}
- Keep it under 500 characters (Threads limit)
- Make it engaging and encourage people to check out the product
- Include the product link naturally in the post
- Do NOT use markdown formatting — just plain text

Output ONLY the post text, nothing else.`;

  const response = await client.chat.completions.create({
    model: ai.model,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 300,
    temperature: 0.8,
  });

  const text = response.choices[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("AI returned empty content");
  }

  return text;
}
