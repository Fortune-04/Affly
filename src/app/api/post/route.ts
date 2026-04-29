import { NextRequest } from "next/server";
import { postToThreads } from "@/lib/threads";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      productUrl: string;
      productName: string;
      productPrice: string | null;
      productImage: string | null;
      platform: string;
      generatedText: string;
    };

    if (!body.generatedText || !body.productUrl) {
      return Response.json(
        { error: "Generated text and product URL are required" },
        { status: 400 }
      );
    }

    // Get settings
    const settings = await prisma.settings.findUnique({
      where: { id: "default" },
    });

    if (!settings?.threadsUserId || !settings?.threadsToken) {
      // Save as draft if Threads not configured
      const post = await prisma.post.create({
        data: {
          productUrl: body.productUrl,
          productName: body.productName,
          productPrice: body.productPrice,
          productImage: body.productImage,
          platform: body.platform,
          generatedText: body.generatedText,
          status: "draft",
          errorMessage: "Threads API not configured. Saved as draft.",
        },
      });
      return Response.json({
        post,
        warning: "Threads API not configured. Post saved as draft. Go to Settings to configure.",
      });
    }

    // Post to Threads
    try {
      const result = await postToThreads(
        settings.threadsUserId,
        settings.threadsToken,
        body.generatedText,
        body.productImage
      );

      const post = await prisma.post.create({
        data: {
          productUrl: body.productUrl,
          productName: body.productName,
          productPrice: body.productPrice,
          productImage: body.productImage,
          platform: body.platform,
          generatedText: body.generatedText,
          threadPostId: result.id,
          status: "posted",
        },
      });

      return Response.json({ post, threadId: result.id });
    } catch (threadError) {
      const errMsg =
        threadError instanceof Error ? threadError.message : "Threads posting failed";

      const post = await prisma.post.create({
        data: {
          productUrl: body.productUrl,
          productName: body.productName,
          productPrice: body.productPrice,
          productImage: body.productImage,
          platform: body.platform,
          generatedText: body.generatedText,
          status: "failed",
          errorMessage: errMsg,
        },
      });

      return Response.json({ post, error: errMsg }, { status: 500 });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create post";
    return Response.json({ error: message }, { status: 500 });
  }
}
