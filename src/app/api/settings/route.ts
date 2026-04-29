import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let settings = await prisma.settings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      settings = await prisma.settings.create({
        data: { id: "default" },
      });
    }

    // Mask sensitive keys for display
    return Response.json({
      ...settings,
      aiApiKey: settings.aiApiKey ? "••••" + settings.aiApiKey.slice(-4) : "",
      threadsToken: settings.threadsToken
        ? "••••" + settings.threadsToken.slice(-4)
        : "",
    });
  } catch (error) {
    return Response.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    // Only update fields that are provided and not masked
    const data: Record<string, unknown> = {};
    const allowedFields = [
      "threadsUserId",
      "threadsToken",
      "aiBaseUrl",
      "aiApiKey",
      "aiModel",
      "defaultTone",
      "defaultLanguage",
      "includeEmoji",
      "includeHashtags",
    ];

    for (const field of allowedFields) {
      if (field in body) {
        const val = body[field];
        // Skip masked values (user didn't change them)
        if (typeof val === "string" && val.startsWith("••••")) continue;
        data[field] = val;
      }
    }

    const settings = await prisma.settings.upsert({
      where: { id: "default" },
      update: data,
      create: { id: "default", ...data },
    });

    return Response.json({
      ...settings,
      aiApiKey: settings.aiApiKey ? "••••" + settings.aiApiKey.slice(-4) : "",
      threadsToken: settings.threadsToken
        ? "••••" + settings.threadsToken.slice(-4)
        : "",
    });
  } catch (error) {
    return Response.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
