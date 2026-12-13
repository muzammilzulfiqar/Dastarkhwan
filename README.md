# Dastarkhwan · دسترخوان

A cosy, personal **recipe diary** web app.

## Features
- **Accounts** — sign up / log in with **email or phone number** + password (each person's recipes are private to them).
- **Recipes** — name, description, category, cuisine, difficulty, prep & cook time, **servings (kitne logon ke liye)**.
- **Ingredients** — quantity, unit, name and a note per item; reorder, remove, or **paste a whole list** at once.
- **Steps** — numbered method; tap steps off while cooking.
- **Notes**, tags, source, star rating, favourites.
- **Serving scaler** — recipe written for 4 but cooking for 8? Change the number of people and every ingredient
  quantity is recalculated (with kitchen-friendly fractions). The scaled version can be **saved as a new recipe**.
- **Sharing** — pick one or many recipes and create a share link, valid for 1 week, 1 month, 1 year or forever,
  optionally protected by a 6-digit PIN. Recipients see only those recipes (read-only, no account needed).
  The **Shared** section lists every link with its PIN, views and expiry; change/remove the PIN, renew,
  or destroy a link at any time without affecting the recipes. Too many wrong PIN tries lock the link for 15 minutes.
- Search (title, ingredients, tags, notes), category filter, favourites filter, sorting.
- "I cooked this" log, duplicate, share (WhatsApp-friendly text), print, copy ingredient list.
- Mobile-first, installable (PWA manifest), soft pink theme.

## Tech
Next.js (App Router) · Tailwind CSS · Neon Postgres · JWT cookie sessions (bcrypt-hashed passwords).

Tables are created automatically on first request.

## Environment variables
| Name | Notes |
| --- | --- |
| `DATABASE_URL` | Neon Postgres URL — added automatically when a Neon database is connected to the Vercel project. |
| `AUTH_SECRET` | Long random string used to sign login sessions. |

## Local development
```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL and AUTH_SECRET
npm run dev
```
A local Postgres URL (`postgres://...@localhost/...`) also works for development.
