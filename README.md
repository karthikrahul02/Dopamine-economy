# Dopamine Economy

A behavioral intelligence system that treats stimulation like a measurable economy instead of a vague habit problem.

## What this MVP includes

- A premium Next.js dashboard that shows dopamine debt or growth in real time.
- A scoring engine that converts intake and recovery activities into units.
- Manual behavior logging wired to a reusable event model.
- AI insight generation through a Gemini API route with a local heuristic fallback.
- Intervention suggestions that convert debt into specific recovery actions.
- A timeline, trigger map, and ledger for interpreting daily behavior.

## Stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS for styling
- Google Gemini API for optional AI insights
- Local-first storage for the MVP

## Project structure

```text
app/
  api/
    insights/route.ts
    score/route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  dashboard.tsx
lib/
  activity-templates.ts
  demo-data.ts
  gemini.ts
  scoring.ts
  types.ts
```

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   copy .env.example .env
   ```

3. Add your Gemini API key to `.env` if you want live AI-generated insights.

4. Run the app:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`

## Behavior model

Each activity template has:

- `kind`: `intake` or `recovery`
- `unitsPerMinute`: how aggressively it adds debt or earns it back
- `category`: behavioral grouping for insights and interventions

The current score is:

```text
Recovery - Intake = Dopamine Score
```

State thresholds:

- `< 0`: debt
- `0-24`: balanced
- `25+`: growth

## API routes

- `POST /api/score`
  - Input: `{ activities }`
  - Output: `{ score }`

- `POST /api/insights`
  - Input: `{ activities, streak?, date? }`
  - Output: `{ insights, interventions, snapshot }`

## Recommended next steps

- Replace local storage with Firebase Auth + Firestore.
- Connect Android Usage Stats or a browser extension to the same `LoggedActivity` schema.
- Add push notifications and app-delay interventions.
- Train adaptive scoring per user based on relapse and recovery patterns.
