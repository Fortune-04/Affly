# Affly — Affiliate Automation for Threads

Paste a Shopee/Lazada product link → AI generates engaging content → post to Instagram Threads.

## Features

- **Product Scraper** — extracts name, price, and image from Shopee/Lazada links
- **AI Content Generator** — uses OpenAI (GPT-4o-mini) to create affiliate posts
- **Threads Integration** — posts directly via Meta's Threads API
- **Post History** — tracks all generated/posted content with status
- **Configurable** — tone (casual/professional/hype), language (EN/MS/ID), emoji, hashtags

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Prisma + SQLite
- OpenAI API
- Meta Threads API

## Setup

```bash
# Install dependencies
npm install

# Set up database
npx prisma migrate dev

# Start dev server
npm run dev
```

Open http://localhost:3000

## Configuration

Go to **Settings** in the app to configure:

1. **OpenAI API Key** — get one at https://platform.openai.com/api-keys
2. **Threads API** (optional) — set up at https://developers.facebook.com/
   - Without Threads credentials, posts are saved as drafts
   - You can still copy generated content manually

## Workflow

1. Paste a Shopee/Lazada product link
2. Click **Fetch** to scrape product info
3. Click **Generate Content** to create an AI-written post
4. Edit the text if needed
5. Click **Post to Threads** (or copy manually)
