# TrustEstate AI — 2nd Place, CBRE Sponsor Track, HackUTD 2025

**TrustEstate AI is your go-to for real estate. We use AI and enterprise-grade trust verification to deliver market insights and property analytics you can actually trust.**

TrustEstate AI is an AI real-estate assistant built at HackUTD 2025 (Nov 8–9, 2025, UT Dallas). Finding reliable real-estate information online is hard: listings give you plenty of data but never say whether it is reliable or current. TrustEstate AI combines CBRE data with AI that fact-checks live, so every property comes with a reason to trust it — not just a price.

- 🥈 **2nd Place, CBRE Sponsor Track — HackUTD 2025**
- [Devpost](https://devpost.com/software/cbre-project)

## What it does

- **Browse on a map.** Find properties through an interactive Google Map interface.
- **Property profiles with more than the listing.** Each profile includes prices, features, photos, and past sales, enriched with CBRE data.
- **An AI assistant that shows its work.** Ask questions, get summaries of insights and property histories — and, most importantly, get facts checked against real Google Search results.
- **A trust score for every property.** Each property gets a trust/confidence score showing how well internal data matches outside sources like news, public records, and other listing sites, so you can see which homes you can actually trust.
- **Save what you like.** Preferences and saved properties are kept in browser localStorage, so the experience stays personal without needing a login.

## How it was built

- **Frontend:** React 18 + TypeScript, built with Vite; Tailwind CSS and shadcn/ui components; Recharts for property analytics charts.
- **Maps:** Google Maps JavaScript API for interactive browsing.
- **AI:** Google Gemini, using tool-calling to search Google and verify facts in real time, then explaining each trust score with sources and visual meters.
- **Data:** CBRE's data is private, so the demo runs on realistic sample profiles in `properties.json`.

A full write-up of the project (inspiration, challenges, accomplishments, what's next) lives in [`cbre-ai-assistant-main/README.md`](cbre-ai-assistant-main/README.md).

## Repo layout

- `cbre-ai-assistant-main/` — the app (`src/`, `public/`, `package.json`, `vite.config.ts`, `tailwind.config.ts`).
- `cbre-ai-assistant-main/server/chat.ts` — the server-side assistant endpoint; `netlify/functions/chat.ts` exposes it on Netlify.

## Run it

```bash
cd cbre-ai-assistant-main
npm install
cp .env.example .env   # then fill in the two keys
npm run dev            # http://localhost:8080
```

### Keys

| Variable | Where it runs | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server only (`/api/chat`) | Never sent to the browser. Do not give it a `VITE_` prefix. Set a quota on it in Google Cloud. |
| `VITE_GOOGLE_MAPS_API_KEY` | Browser | Public by design. Restrict it to your site's URLs (HTTP referrers) and to the Maps JavaScript API. |

Keys are never committed: `.env` is git-ignored. The app still runs without them; the map and the assistant show a "not configured" message.

### How the assistant works

The browser sends only the question to `/api/chat` (`server/chat.ts`). The server adds the prompt and the sample property data, asks Gemini to ground the answer in Google Search, and returns the answer with whatever links Google Search returned (it says so when an answer was not checked against the web). Requests are limited per IP address.

## Deploy (Netlify)

`netlify.toml` at the repo root builds `cbre-ai-assistant-main` and serves `netlify/functions/chat.ts` at `/api/chat`.

1. Create a Netlify site from this repository.
2. In Site configuration → Environment variables, add `GEMINI_API_KEY` and `VITE_GOOGLE_MAPS_API_KEY`.
3. Add the site's URL to the Maps key's allowed HTTP referrers, then deploy.

## Team

- Ishan Sowgathali ([Ish0212](https://github.com/Ish0212))
- Vedha Vaddepally ([DarthDexTroy](https://github.com/DarthDexTroy) · [LinkedIn](https://www.linkedin.com/in/vedha-vaddepally-9a842133b))
- Yuvan Muruganandham ([yuvanmuru-dev](https://github.com/yuvanmuru-dev))
- Krishang Reddy Mandala ([rigshank](https://github.com/rigshank))

## Links

- Devpost: https://devpost.com/software/cbre-project
- HackUTD 2025 (Lost in the Pages): Nov 8–9, 2025, UT Dallas
