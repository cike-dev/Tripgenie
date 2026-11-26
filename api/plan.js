// Vercel serverless function: builds a travel itinerary with Groq (Llama 3.3 70B).
// The API key stays on the server and is never sent to the browser.

const BUDGETS = ["budget", "mid-range", "luxury"];
const INTERESTS = [
  "food", "culture", "nature", "adventure", "beaches",
  "shopping", "nightlife", "history", "relaxation",
];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let { destination, days, budget, interests } = req.body || {};

  destination = typeof destination === "string" ? destination.trim() : "";
  days = Number(days);
  interests = Array.isArray(interests)
    ? interests.filter((i) => INTERESTS.includes(i)).slice(0, 5)
    : [];

  if (destination.length < 2 || destination.length > 60) {
    return res.status(400).json({ error: "Please enter a valid destination." });
  }
  if (!Number.isInteger(days) || days < 1 || days > 7) {
    return res.status(400).json({ error: "Choose between 1 and 7 days." });
  }
  if (!BUDGETS.includes(budget)) budget = "mid-range";
  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: "Server is missing GROQ_API_KEY." });
  }

  const system = `You are an expert travel planner. Reply with ONLY valid JSON in exactly this shape:
{
  "title": "short catchy trip title",
  "tagline": "one inspiring sentence",
  "best_time": "best time of year to visit",
  "estimated_cost": "rough total per person in USD, e.g. $600 - $900",
  "days": [
    {
      "day": 1,
      "title": "theme of the day",
      "morning": "1-2 sentences with a specific place or activity",
      "afternoon": "1-2 sentences with a specific place or activity",
      "evening": "1-2 sentences with a specific place or activity",
      "food": "one local dish or restaurant type to try"
    }
  ],
  "tips": ["3 short practical tips"]
}
The "days" array must contain exactly ${days} item(s). Use real, well-known places. Keep every text field concise.`;

  const user = `Destination: ${destination}
Trip length: ${days} day(s)
Budget: ${budget}
Interests: ${interests.length ? interests.join(", ") : "a bit of everything"}`;

  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        // Model can be changed from Vercel settings (GROQ_MODEL) without editing code.
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        temperature: 0.7,
        // gpt-oss is a reasoning model: keep thinking short so replies stay fast,
        // and leave enough room for the full itinerary.
        reasoning_effort: "low",
        max_tokens: 4000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });

    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).json({ error: data?.error?.message || "AI request failed." });
    }

    let plan;
    try {
      plan = JSON.parse(data.choices[0].message.content);
    } catch {
      return res.status(502).json({ error: "The AI returned an unexpected answer. Please try again." });
    }
    if (!plan || !Array.isArray(plan.days) || plan.days.length === 0) {
      return res.status(502).json({ error: "The AI returned an incomplete plan. Please try again." });
    }

    return res.status(200).json({ plan });
  } catch {
    return res.status(500).json({ error: "Could not reach the AI service." });
  }
}
