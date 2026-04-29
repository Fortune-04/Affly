import { NextRequest } from "next/server";
import { generateContent } from "@/lib/ai";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      productName: string;
      productPrice: string | null;
      productUrl: string;
      platform: string;
    };

    if (!body.productName || !body.productUrl) {
      return Response.json(
        { error: "Product name and URL are required" },
        { status: 400 }
      );
    }

    // Get settings
    let settings = await prisma.settings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      settings = await prisma.settings.create({
        data: { id: "default" },
      });
    }

    if (!settings.aiApiKey) {
      return Response.json(
        { error: "AI API key not configured. Please go to Settings." },
        { status: 400 }
      );
    }

    const text = await generateContent(
      {
        baseUrl: settings.aiBaseUrl,
        apiKey: settings.aiApiKey,
        model: settings.aiModel,
      },
      {
        productName: body.productName,
        productPrice: body.productPrice,
        productUrl: body.productUrl,
        platform: body.platform,
        tone: settings.defaultTone,
        language: settings.defaultLanguage,
        includeEmoji: settings.includeEmoji,
        includeHashtags: settings.includeHashtags,
      }
    );

    return Response.json({ text });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate content";
    return Response.json({ error: message }, { status: 500 });
  }
}
