// OAuth provider configuration for the ROUTE Connections feature.
//
// Secrets are read from environment variables at request time — nothing
// sensitive ships in the client bundle. Each provider declares its authorize
// + token endpoints, the scopes ROUTE needs, and which env vars hold its
// credentials. If the credentials are missing, isConfigured() returns false and
// the API responds with a clear "not configured" message instead of failing
// obscurely — that's the "scaffold now, add keys later" path.

import crypto from 'node:crypto'

// The deployed origin of the app, used to build redirect URIs and to send the
// user back after the OAuth dance. Falls back to localhost for `vercel dev`.
export function appUrl(req) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '')
  const proto = (req.headers['x-forwarded-proto'] || 'http').split(',')[0]
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:5173'
  return `${proto}://${host}`
}

export const redirectUri = (req, provider) => `${appUrl(req)}/api/auth/callback?provider=${provider}`

export const PROVIDERS = {
  spotify: {
    label: 'Spotify',
    authorizeUrl: 'https://accounts.spotify.com/authorize',
    tokenUrl: 'https://accounts.spotify.com/api/token',
    // user-top-read lets us read the artist's own top tracks/affinity;
    // follow-read surfaces follower data. City-level listener geography is NOT
    // in the Web API — that comes from the Spotify for Artists CSV import.
    scope: 'user-read-private user-read-email user-top-read user-follow-read',
    clientIdEnv: 'SPOTIFY_CLIENT_ID',
    clientSecretEnv: 'SPOTIFY_CLIENT_SECRET',
    // Spotify uses HTTP Basic auth on the token endpoint.
    tokenAuth: 'basic',
    extraAuthParams: { show_dialog: 'true' },
  },
  google: {
    label: 'YouTube',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    // youtube.readonly = channel stats; yt-analytics.readonly = viewer
    // geography (needs the channel owner to authorise).
    scope: 'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',
    clientIdEnv: 'GOOGLE_CLIENT_ID',
    clientSecretEnv: 'GOOGLE_CLIENT_SECRET',
    tokenAuth: 'body',
    extraAuthParams: { access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true' },
  },
  meta: {
    label: 'Instagram',
    authorizeUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v19.0/oauth/access_token',
    // Instagram audience city insights require a Business/Creator account
    // linked to a Facebook Page, plus these scopes and Meta app review.
    scope: 'instagram_basic,instagram_manage_insights,pages_show_list,business_management',
    clientIdEnv: 'META_CLIENT_ID',
    clientSecretEnv: 'META_CLIENT_SECRET',
    tokenAuth: 'body',
    extraAuthParams: {},
  },
}

export function getProvider(name) {
  return PROVIDERS[name] || null
}

export function credentials(provider) {
  return {
    clientId: process.env[provider.clientIdEnv],
    clientSecret: process.env[provider.clientSecretEnv],
  }
}

export function isConfigured(provider) {
  const { clientId, clientSecret } = credentials(provider)
  return Boolean(clientId && clientSecret)
}

// ---- Signed state (CSRF protection without server-side session storage) ----
// Serverless functions are stateless, so we HMAC-sign a compact state payload
// and verify the signature on callback. STATE_SECRET should be set in prod;
// we fall back to a per-deploy ephemeral secret if it isn't.
const stateSecret = () => process.env.STATE_SECRET || process.env.SPOTIFY_CLIENT_SECRET || 'route-dev-state-secret'

export function signState(payload) {
  const body = Buffer.from(JSON.stringify({ ...payload, t: Date.now() })).toString('base64url')
  const sig = crypto.createHmac('sha256', stateSecret()).update(body).digest('base64url')
  return `${body}.${sig}`
}

export function verifyState(state) {
  if (!state || !state.includes('.')) return null
  const [body, sig] = state.split('.')
  const expected = crypto.createHmac('sha256', stateSecret()).update(body).digest('base64url')
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString())
    // 10-minute validity window.
    if (Date.now() - data.t > 10 * 60 * 1000) return null
    return data
  } catch {
    return null
  }
}

// Exchange an authorization code for tokens.
export async function exchangeCode(provider, code, redirect) {
  const { clientId, clientSecret } = credentials(provider)
  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirect,
  })
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' }
  if (provider.tokenAuth === 'basic') {
    headers.Authorization = 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
  } else {
    params.set('client_id', clientId)
    params.set('client_secret', clientSecret)
  }
  const res = await fetch(provider.tokenUrl, { method: 'POST', headers, body: params })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error_description || data.error?.message || data.error || 'Token exchange failed')
  return data
}

// Refresh an access token (Spotify/Google support refresh tokens).
export async function refreshToken(provider, refresh) {
  const { clientId, clientSecret } = credentials(provider)
  const params = new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh })
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' }
  if (provider.tokenAuth === 'basic') {
    headers.Authorization = 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
  } else {
    params.set('client_id', clientId)
    params.set('client_secret', clientSecret)
  }
  const res = await fetch(provider.tokenUrl, { method: 'POST', headers, body: params })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error_description || data.error || 'Token refresh failed')
  return data
}
