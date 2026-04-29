import { NextRequest } from "next/server";
import { scrapeProduct } from "@/lib/scraper";

export async function POST(request: NextRequest) {
  try {
    const { url } = (await request.json()) as { url: string };

    if (!url) {
      return Response.json({ error: "URL is required" }, { status: 400 });
    }

    const product = await scrapeProduct(url);
    return Response.json(product);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to scrape product";
    return Response.json({ error: message }, { status: 500 });
  }
}
