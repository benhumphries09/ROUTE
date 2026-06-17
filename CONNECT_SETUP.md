# Connecting real artist data to ROUTE

ROUTE can pull live data from **Spotify**, **YouTube**, and **Instagram**, and
import accurate listeners-by-city from **Spotify for Artists**. This guide gets
each connection working. Until you add keys, the app still runs on simulated
data and the CSV import below works on its own.

---

## How it fits together

- **Frontend** — the Vite/React app (`src/`). The new **Connections** page
  (`/connections`) starts each OAuth flow and shows what's connected.
- **Backend** — Vercel serverless functions in `api/`. They hold the client
  *secrets* (which can never live in the browser) and do the OAuth token
  exchange + proxy the platform APIs.
- **City data** — comes from a **Spotify for Artists CSV export**, parsed
  entirely in the browser. No API, no credentials. This is the most accurate
  source for "where to tour" and works today.

```
Browser ──/api/auth/start──▶ Provider consent ──callback──▶ /api/auth/callback
   ▲                                                              │ exchanges code
   └──────────────── access token (URL fragment) ◀───────────────┘  using secret
```

---

## 0. Local prerequisites

Live OAuth needs the serverless functions running, which the plain Vite dev
server does **not** do. Use Vercel's local runtime:

```bash
npm i -g vercel
cd route
cp .env.example .env.local   # then fill in keys (see below)
vercel dev                   # serves the SPA + /api together
```

The CSV import and the rest of the app work under plain `npm run dev` too — only
live OAuth needs `vercel dev`.

Generate the state-signing secret once:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# paste into STATE_SECRET in .env.local
```

Set `APP_URL` to the origin you load the app from (e.g. `http://localhost:3000`
— `vercel dev` prints the port).

---

## 1. Spotify

1. Go to <https://developer.spotify.com/dashboard> → **Create app**.
2. Add this Redirect URI exactly:
   `${APP_URL}/api/auth/callback?provider=spotify`
   (e.g. `http://localhost:3000/api/auth/callback?provider=spotify`).
3. Copy the **Client ID** and **Client Secret** into `.env.local`:
   `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`.

What you get: the connected user's profile, top-artist genres, and follower
count. **Monthly-listeners-by-city is not in the Spotify API** — use the CSV
import in section 4 for that.

## 2. YouTube (Google)

1. Go to <https://console.cloud.google.com> → create/select a project.
2. **APIs & Services → Library**: enable **YouTube Data API v3** and
   **YouTube Analytics API**.
3. **OAuth consent screen**: configure (External), add yourself as a test user.
4. **Credentials → Create credentials → OAuth client ID → Web application**.
   Authorised redirect URI:
   `${APP_URL}/api/auth/callback?provider=google`
5. Copy into `.env.local`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

What you get: channel subscribers / views / video count. Viewer geography needs
the YouTube Analytics API (the owner authorises it via the same consent) — wired
as a follow-up.

## 3. Instagram (Meta)

Instagram audience data requires a **Business or Creator account linked to a
Facebook Page**.

1. Go to <https://developers.facebook.com/apps> → **Create app** → type
   *Business*.
2. Add the **Instagram Graph API** product.
3. **Facebook Login → Settings**: add Valid OAuth Redirect URI:
   `${APP_URL}/api/auth/callback?provider=meta`
4. Copy **App ID** / **App Secret** into `.env.local`:
   `META_CLIENT_ID`, `META_CLIENT_SECRET`.
5. For production, submit for **App Review** to get
   `instagram_manage_insights` (audience city demographics) approved.

What you get: IG username, follower count, media count (and city demographics
once insights scope is approved).

---

## 4. Spotify for Artists — city listener import (no credentials needed)

This is the accurate source for the demand engine.

1. Open **Spotify for Artists** (artists.spotify.com) → **Audience** →
   **Where people listen**.
2. Export / download the city list (CSV). Columns vary, but ROUTE looks for a
   **city/location** column and a **listeners** column.
3. In ROUTE, go to **Connections → Import listener cities**, drop in the CSV.
   ROUTE parses it, maps known cities to its venue database, and rebuilds your
   audience + demand scores from the real numbers.

If you don't have a CSV handy, you can paste rows as `City, Listeners` — the
importer accepts both.

---

## 5. Deploying

In the Vercel dashboard → **Settings → Environment Variables**, add the same
keys you put in `.env.local`, set `APP_URL` to your production URL, and add the
production redirect URIs to each provider's developer console.

## Security notes

- Client secrets only ever live in serverless env vars, never in the bundle.
- OAuth `state` is HMAC-signed (`STATE_SECRET`) to block CSRF.
- The current build returns the access token to the SPA via the URL fragment and
  stores it in localStorage — fine for a single-user MVP. The production upgrade
  is an httpOnly session cookie + a server-side token store (e.g. Vercel KV) so
  tokens never reach client JS. This is called out in `api/auth/callback.js`.
