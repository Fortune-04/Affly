import * as cheerio from "cheerio";

export interface ProductInfo {
  name: string;
  price: string | null;
  image: string | null;
  platform: "shopee" | "lazada";
  url: string;
}

function detectPlatform(url: string): "shopee" | "lazada" | null {
  if (url.includes("shopee")) return "shopee";
  if (url.includes("lazada")) return "lazada";
  return null;
}

function extractShopeeData(html: string, url: string): ProductInfo {
  const $ = cheerio.load(html);

  // Shopee embeds product data in script tags as JSON-LD or meta tags
  let name =
    $('meta[property="og:title"]').attr("content") ||
    $("title").text().trim() ||
    "Unknown Product";

  let price =
    $('meta[property="product:price:amount"]').attr("content") ||
    $('meta[property="og:price:amount"]').attr("content") ||
    null;

  const currency =
    $('meta[property="product:price:currency"]').attr("content") || "MYR";

  if (price) {
    price = `${currency} ${price}`;
  }

  let image =
    $('meta[property="og:image"]').attr("content") ||
    null;

  // Clean up Shopee title (often has " | Shopee Malaysia" suffix)
  name = name.replace(/\s*\|.*$/, "").trim();

  return { name, price, image, platform: "shopee", url };
}

function extractLazadaData(html: string, url: string): ProductInfo {
  const $ = cheerio.load(html);

  let name =
    $('meta[property="og:title"]').attr("content") ||
    $("title").text().trim() ||
    "Unknown Product";

  let price =
    $('meta[property="product:price:amount"]').attr("content") ||
    $('meta[property="og:price:amount"]').attr("content") ||
    null;

  const currency =
    $('meta[property="product:price:currency"]').attr("content") || "MYR";

  if (price) {
    price = `${currency} ${price}`;
  }

  let image =
    $('meta[property="og:image"]').attr("content") ||
    null;

  // Clean up Lazada title
  name = name.replace(/\s*[-|].*Lazada.*$/i, "").trim();

  return { name, price, image, platform: "lazada", url };
}

function extractGenericData(html: string, url: string): ProductInfo {
  const $ = cheerio.load(html);

  const name =
    $('meta[property="og:title"]').attr("content") ||
    $("title").text().trim() ||
    "Unknown Product";

  const price =
    $('meta[property="product:price:amount"]').attr("content") || null;

  const image =
    $('meta[property="og:image"]').attr("content") || null;

  const platform = detectPlatform(url) || "shopee";

  return { name, price, image, platform, url };
}

export async function scrapeProduct(url: string): Promise<ProductInfo> {
  const platform = detectPlatform(url);

  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.5",
    },
    redirect: "follow",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
  }

  const html = await response.text();

  switch (platform) {
    case "shopee":
      return extractShopeeData(html, url);
    case "lazada":
      return extractLazadaData(html, url);
    default:
      return extractGenericData(html, url);
  }
}
