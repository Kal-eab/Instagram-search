# OutreachHQ

A **local-only** web app for discovering and tracking Instagram outreach to Ethiopian / Habesha restaurants in Dubai. Built with Next.js + Tailwind, a dark theme with lime-green accents, and the Space Grotesk font.

> Runs only on `localhost` via `npm run dev`. No external database — all tracker data lives in your browser's `localStorage`.

## Features

1. **Instagram Discovery** — Claude (`claude-sonnet-4-6`) reasons over Habesha hashtag communities to surface likely restaurants, handles, pain points, and bilingual (English / Amharic) DM + WhatsApp messages. It does **not** scrape Instagram.
2. **WhatsApp Message Generator** — tight 4-sentence pitches with a language toggle and a favorites list.
3. **Outreach Tracker** — auto-populated, editable, filterable, CSV-exportable, with a revenue calculator (Closed Won × $120 = MRR).

A **dashboard** (discovered / DMed / replied / closed / conversion / MRR / follow-ups due today) stays visible on every tab.

## Setup

```bash
npm install
cp .env.local.example .env.local   # then add your Claude key
npm run dev
```

Open http://localhost:3000

### API key

- **Claude** — set `ANTHROPIC_API_KEY` in `.env.local`, or paste it into `lib/anthropic.js`.

If the Claude key is missing, AI features return a friendly error.

## Notes

- The API key is only ever read server-side (inside Next.js API routes), never shipped to the browser.
- All Claude calls use `claude-sonnet-4-6`; restaurant discovery uses `max_tokens: 4000`.
