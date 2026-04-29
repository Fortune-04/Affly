"use client";

import { useState } from "react";
import {
  Link2,
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Copy,
  RefreshCw,
  Clock,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface ProductInfo {
  name: string;
  price: string | null;
  image: string | null;
  platform: string;
  url: string;
}

interface PostRecord {
  id: string;
  productName: string;
  productUrl: string;
  platform: string;
  generatedText: string;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}

type Step = "idle" | "scraping" | "scraped" | "generating" | "generated" | "posting" | "done";

export default function Dashboard() {
  const [url, setUrl] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [product, setProduct] = useState<ProductInfo | null>(null);
  const [generatedText, setGeneratedText] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [postsLoaded, setPostsLoaded] = useState(false);

  const reset = () => {
    setUrl("");
    setStep("idle");
    setProduct(null);
    setGeneratedText("");
    setError("");
    setWarning("");
  };

  const handleScrape = async () => {
    if (!url.trim()) return;
    setError("");
    setStep("scraping");

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProduct(data);
      setStep("scraped");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to scrape");
      setStep("idle");
    }
  };

  const handleGenerate = async () => {
    if (!product) return;
    setError("");
    setStep("generating");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: product.name,
          productPrice: product.price,
          productUrl: product.url,
          platform: product.platform,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setGeneratedText(data.text);
      setStep("generated");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate");
      setStep("scraped");
    }
  };

  const handlePost = async () => {
    if (!product || !generatedText) return;
    setError("");
    setWarning("");
    setStep("posting");

    try {
      const res = await fetch("/api/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productUrl: product.url,
          productName: product.name,
          productPrice: product.price,
          productImage: product.image,
          platform: product.platform,
          generatedText,
        }),
      });
      const data = await res.json();
      if (data.warning) setWarning(data.warning);
      if (!res.ok && !data.warning) throw new Error(data.error);
      setStep("done");
      loadPosts();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to post");
      setStep("generated");
    }
  };

  const loadPosts = async () => {
    try {
      const res = await fetch("/api/posts");
      const data = await res.json();
      if (Array.isArray(data)) {
        setPosts(data);
        setPostsLoaded(true);
      }
    } catch {
      // silently fail
    }
  };

  const copyText = () => {
    navigator.clipboard.writeText(generatedText);
  };

  // Load posts on first render
  if (!postsLoaded) loadPosts();

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Paste a Shopee/Lazada link → generate content → post to Threads
        </p>
      </div>

      {/* Step 1: URL Input */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Link2 className="w-4 h-4" />
          Step 1 — Paste Product Link
        </div>
        <div className="flex gap-3">
          <input
            type="url"
            placeholder="https://shopee.com.my/product/..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={step !== "idle"}
            className="flex-1 px-4 py-2.5 rounded-lg bg-background border border-input text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
            onKeyDown={(e) => e.key === "Enter" && handleScrape()}
          />
          <button
            onClick={handleScrape}
            disabled={!url.trim() || step !== "idle"}
            className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {step === "scraping" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Link2 className="w-4 h-4" />
            )}
            Fetch
          </button>
        </div>
      </div>

      {/* Product Preview */}
      {product && (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Sparkles className="w-4 h-4" />
            Step 2 — Product Found
          </div>
          <div className="flex gap-4">
            {product.image && (
              <img
                src={product.image}
                alt={product.name}
                className="w-20 h-20 rounded-lg object-cover bg-muted"
              />
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">{product.name}</h3>
              {product.price && (
                <p className="text-primary font-medium mt-1">{product.price}</p>
              )}
              <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground capitalize">
                {product.platform}
              </span>
            </div>
          </div>
          <button
            onClick={handleGenerate}
            disabled={step === "generating"}
            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
          >
            {step === "generating" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Generate Content
          </button>
        </div>
      )}

      {/* Generated Content */}
      {generatedText && (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Send className="w-4 h-4" />
              Step 3 — Review & Post
            </div>
            <div className="flex gap-2">
              <button
                onClick={copyText}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
                title="Copy text"
              >
                <Copy className="w-4 h-4 text-muted-foreground" />
              </button>
              <button
                onClick={handleGenerate}
                disabled={step === "generating"}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
                title="Regenerate"
              >
                <RefreshCw
                  className={cn(
                    "w-4 h-4 text-muted-foreground",
                    step === "generating" && "animate-spin"
                  )}
                />
              </button>
            </div>
          </div>
          <textarea
            value={generatedText}
            onChange={(e) => setGeneratedText(e.target.value)}
            rows={6}
            className="w-full px-4 py-3 rounded-lg bg-background border border-input text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <p className="text-xs text-muted-foreground">
            {generatedText.length}/500 characters
          </p>
          <div className="flex gap-3">
            <button
              onClick={handlePost}
              disabled={step === "posting"}
              className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
            >
              {step === "posting" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Post to Threads
            </button>
            <button
              onClick={reset}
              className="px-5 py-2.5 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
            >
              Start Over
            </button>
          </div>
        </div>
      )}

      {/* Success / Warning / Error banners */}
      {step === "done" && (
        <div className="rounded-xl border border-success/30 bg-success/10 p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
          <div>
            <p className="text-sm font-medium text-success">
              {warning ? "Saved as Draft" : "Posted to Threads!"}
            </p>
            {warning && (
              <p className="text-xs text-muted-foreground mt-0.5">{warning}</p>
            )}
          </div>
          <button
            onClick={reset}
            className="ml-auto px-4 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-sm hover:bg-secondary/80 transition-colors"
          >
            New Post
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Post History */}
      {posts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Recent Posts</h2>
          <div className="space-y-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className="rounded-xl border border-border bg-card p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-sm truncate max-w-[70%]">
                    {post.productName}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-xs font-medium",
                        post.status === "posted" &&
                          "bg-success/20 text-success",
                        post.status === "draft" &&
                          "bg-warning/20 text-warning",
                        post.status === "failed" &&
                          "bg-destructive/20 text-destructive"
                      )}
                    >
                      {post.status}
                    </span>
                    <span className="text-xs text-muted-foreground capitalize">
                      {post.platform}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {post.generatedText}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(post.createdAt), {
                      addSuffix: true,
                    })}
                  </div>
                  <a
                    href={post.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Product
                  </a>
                </div>
                {post.errorMessage && (
                  <p className="text-xs text-destructive">{post.errorMessage}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
