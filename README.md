# Dastarkhwan · دسترخوان

A cosy, personal **recipe diary** web app.

## Features
- **Accounts** — sign up / log in with **email or phone number** + password (each person's recipes are private to them).
- **Recipes** — name, photo, description, category, cuisine, difficulty, prep & cook time, **servings (kitne logon ke liye)**.
- **Ingredients** — quantity, unit, name and a note per item; reorder, remove, or **paste a whole list** at once.
- **Steps** — numbered method; tap steps off while cooking.
- **Notes**, tags, source, star rating, favourites.
- **AI serving scaler** — recipe written for 4 but cooking for 8? Pick the number of people and AI rescales every
  ingredient sensibly (spices/salt slightly less than linear, whole items rounded, practical units) and adds tips.
  An instant proportional calculation is shown first and is used as a fallback if AI is unavailable.
  The scaled version can be **saved as a new recipe**.
- Search (title, ingredients, tags, notes), category filter, favourites filter, sorting.
- "I cooked this" log, duplicate, share (WhatsApp-friendly text), print, copy ingredient list.
- Mobile-first, installable (PWA manifest), soft pink theme.

## Tech
Next.js (App Router) · Tailwind CSS · Neon Postgres · Vercel AI Gateway (AI SDK) · JWT cookie sessions (bcrypt-hashed passwords).

Tables are created automatically on first request.

## Environment variables
| Name | Notes |
| --- | --- |
| `DATABASE_URL` | Neon Postgres URL — added automatically when a Neon database is connected to the Vercel project. |
| `AUTH_SECRET` | Long random string used to sign login sessions. |
| `AI_GATEWAY_API_KEY` | Only needed outside Vercel; on Vercel the AI Gateway authenticates automatically. |
| `AI_MODEL` | Optional model override (default `anthropic/claude-haiku-5.5`). |

## Local development
```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL and AUTH_SECRET
npm run dev
```
A local Postgres URL (`postgres://...@localhost/...`) also works for development.
