# ✈️ TripGenie – AI Travel Planner

A Gen AI mini project that creates a complete day-by-day travel itinerary in seconds. Enter a destination, number of days, budget and interests, and the AI returns a styled timeline with morning, afternoon and evening plans, food suggestions, cost estimate and travel tips.

- **LLM:** Llama 3.3 70B (`llama-3.3-70b-versatile`)
- **API:** [Groq](https://console.groq.com) (very fast inference, free tier)
- **Frontend:** plain HTML + CSS + JavaScript (no framework, no build step)
- **Backend:** one serverless function (`api/plan.js`) that keeps the API key secret and asks the model for structured JSON

## Project structure

```
tripgenie/
├── index.html      # landing page + planner UI
├── api/plan.js     # serverless function that calls Groq
├── package.json
├── .env.example
└── README.md
```

## Run locally

1. Get a free API key at https://console.groq.com/keys
2. Install the Vercel CLI: `npm i -g vercel`
3. In this folder run `vercel dev`
4. Add your key as an environment variable named `GROQ_API_KEY` (use `.env.example` as a template, save it as `.env`)
5. Open http://localhost:3000

## Deploy (free) on Vercel

1. Push this folder to a GitHub repository.
2. Go to https://vercel.com → **Add New → Project** → import the repository.
3. Under **Environment Variables** add `GROQ_API_KEY` with your key.
4. Click **Deploy** to get a live link like `https://your-project.vercel.app`.

## How it works

1. The browser sends `{ destination, days, budget, interests }` to `/api/plan`.
2. The serverless function validates the input, builds a prompt and calls the Groq chat completions API in JSON mode.
3. The structured plan is returned and rendered as a timeline, with a copy button and print-to-PDF.

## Disclaimer

AI-generated suggestions can be inaccurate. Verify opening hours, prices and travel rules before you go.

## License

MIT
