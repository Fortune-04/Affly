"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";

interface SettingsData {
  threadsUserId: string;
  threadsToken: string;
  aiBaseUrl: string;
  aiApiKey: string;
  aiModel: string;
  defaultTone: string;
  defaultLanguage: string;
  includeEmoji: boolean;
  includeHashtags: boolean;
}

const AI_PRESETS: { label: string; baseUrl: string; model: string; keyUrl: string }[] = [
  { label: "Groq", baseUrl: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile", keyUrl: "https://console.groq.com/keys" },
  { label: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini", keyUrl: "https://platform.openai.com/api-keys" },
  { label: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", model: "meta-llama/llama-3.3-70b-instruct:free", keyUrl: "https://openrouter.ai/keys" },
  { label: "Together AI", baseUrl: "https://api.together.xyz/v1", model: "meta-llama/Llama-3.3-70B-Instruct-Turbo", keyUrl: "https://api.together.ai/settings/api-keys" },
  { label: "Ollama (local)", baseUrl: "http://localhost:11434/v1", model: "llama3", keyUrl: "" },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>({
    threadsUserId: "",
    threadsToken: "",
    aiBaseUrl: "https://api.groq.com/openai/v1",
    aiApiKey: "",
    aiModel: "llama-3.3-70b-versatile",
    defaultTone: "casual",
    defaultLanguage: "en",
    includeEmoji: true,
    includeHashtags: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [showThreads, setShowThreads] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        setSettings(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSettings(data);
      setMessage("Settings saved successfully!");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure your API keys and content preferences
        </p>
      </div>

      {/* AI Provider */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold">AI Provider</h2>
        <p className="text-sm text-muted-foreground">
          Choose a provider or enter a custom OpenAI-compatible API endpoint.
        </p>
        <div>
          <label className="text-sm text-muted-foreground mb-1 block">
            Quick Presets
          </label>
          <div className="flex flex-wrap gap-2">
            {AI_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    aiBaseUrl: preset.baseUrl,
                    aiModel: preset.model,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  settings.aiBaseUrl === preset.baseUrl
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-1 block">
            Base URL
          </label>
          <input
            type="url"
            placeholder="https://api.groq.com/openai/v1"
            value={settings.aiBaseUrl}
            onChange={(e) =>
              setSettings({ ...settings, aiBaseUrl: e.target.value })
            }
            className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-1 block">
            API Key
          </label>
          <div className="relative">
            <input
              type={showApiKey ? "text" : "password"}
              placeholder="Your API key"
              value={settings.aiApiKey}
              onChange={(e) =>
                setSettings({ ...settings, aiApiKey: e.target.value })
              }
              className="w-full px-4 py-2.5 pr-10 rounded-lg bg-background border border-input text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showApiKey ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {(() => {
            const preset = AI_PRESETS.find((p) => p.baseUrl === settings.aiBaseUrl);
            if (preset?.keyUrl) {
              return (
                <p className="text-xs text-muted-foreground mt-1">
                  Get your key from{" "}
                  <a
                    href={preset.keyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {preset.label}
                  </a>
                </p>
              );
            }
            return null;
          })()}
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-1 block">
            Model
          </label>
          <input
            type="text"
            placeholder="llama-3.3-70b-versatile"
            value={settings.aiModel}
            onChange={(e) =>
              setSettings({ ...settings, aiModel: e.target.value })
            }
            className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
      </div>

      {/* Threads API */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold">Threads API</h2>
        <p className="text-sm text-muted-foreground">
          Required to post to Threads. Set up at{" "}
          <a
            href="https://developers.facebook.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Meta Developer Portal
          </a>
          . Without this, posts are saved as drafts.
        </p>
        <div className="space-y-3">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              User ID
            </label>
            <input
              type="text"
              placeholder="Your Threads user ID"
              value={settings.threadsUserId}
              onChange={(e) =>
                setSettings({ ...settings, threadsUserId: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              Access Token
            </label>
            <div className="relative">
              <input
                type={showThreads ? "text" : "password"}
                placeholder="Your access token"
                value={settings.threadsToken}
                onChange={(e) =>
                  setSettings({ ...settings, threadsToken: e.target.value })
                }
                className="w-full px-4 py-2.5 pr-10 rounded-lg bg-background border border-input text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <button
                type="button"
                onClick={() => setShowThreads(!showThreads)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showThreads ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Preferences */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold">Content Preferences</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              Tone
            </label>
            <select
              value={settings.defaultTone}
              onChange={(e) =>
                setSettings({ ...settings, defaultTone: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="casual">Casual</option>
              <option value="professional">Professional</option>
              <option value="hype">Hype / Urgency</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              Language
            </label>
            <select
              value={settings.defaultLanguage}
              onChange={(e) =>
                setSettings({ ...settings, defaultLanguage: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="en">English</option>
              <option value="ms">Bahasa Melayu</option>
              <option value="id">Bahasa Indonesia</option>
            </select>
          </div>
        </div>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.includeEmoji}
              onChange={(e) =>
                setSettings({ ...settings, includeEmoji: e.target.checked })
              }
              className="rounded accent-primary"
            />
            Include emojis
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.includeHashtags}
              onChange={(e) =>
                setSettings({ ...settings, includeHashtags: e.target.checked })
              }
              className="rounded accent-primary"
            />
            Include hashtags
          </label>
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2 transition-colors"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Settings
        </button>

        {message && (
          <div className="flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="w-4 h-4" />
            {message}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
