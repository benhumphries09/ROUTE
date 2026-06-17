// Client-side helpers for the live platform connections.
// The heavy lifting (secrets, token exchange) happens in the serverless
// functions under /api — these just kick off the flow, read the result back,
// and fetch normalised stats through the proxy.

export const CONNECT_PLATFORMS = [
  { id: 'spotify', provider: 'spotify', name: 'Spotify', color: '#1DB954', metric: 'Followers & top genres' },
  { id: 'youtube', provider: 'google', name: 'YouTube', color: '#FF0000', metric: 'Subscribers & views' },
  { id: 'instagram', provider: 'meta', name: 'Instagram', color: '#E1306C', metric: 'Followers & reach' },
]

export const PLATFORM_BY_PROVIDER = Object.fromEntries(CONNECT_PLATFORMS.map((p) => [p.provider, p]))

// Send the browser into the provider's consent screen. If the backend isn't
// configured (no API keys yet), /api/auth/start returns JSON we surface instead
// of navigating away.
export async function startConnect(provider) {
  const url = `/api/auth/start?provider=${provider}`
  const backendDown = {
    ok: false,
    message: 'The connection backend isn’t running. Start it with `vercel dev` (see CONNECT_SETUP.md).',
  }
  try {
    const res = await fetch(url, { redirect: 'manual' })
    // A real OAuth start redirects (opaque/0 status under manual redirect).
    if (res.type === 'opaqueredirect' || res.status === 0 || (res.status >= 300 && res.status < 400)) {
      window.location.href = url
      return { ok: true }
    }
    // Plain `vite` with no serverless functions answers /api with the SPA's
    // index.html (200, text/html) — treat that as "backend not running".
    if ((res.headers.get('content-type') || '').includes('text/html')) return backendDown
    const data = await res.json().catch(() => null)
    if (!data) return backendDown
    if (data.error === 'not_configured') {
      return { ok: false, notConfigured: true, message: data.message }
    }
    if (res.ok) {
      window.location.href = url
      return { ok: true }
    }
    return { ok: false, message: data.message || `Could not start ${provider} connection.` }
  } catch {
    // Network error — most likely plain `vite` not `vercel dev`.
    return backendDown
  }
}

// Read tokens the callback put in the URL fragment, e.g.
//   /connections#connected=spotify&access_token=...&refresh_token=...
// Returns { connected, error, provider, tokens } and clears the fragment.
export function readConnectionFragment() {
  const hash = window.location.hash.replace(/^#/, '')
  if (!hash) return null
  const p = new URLSearchParams(hash)
  const result = {
    connected: p.get('connected'),
    error: p.get('error'),
    provider: p.get('provider') || p.get('connected'),
    tokens: {
      accessToken: p.get('access_token') || '',
      refreshToken: p.get('refresh_token') || '',
      expiresIn: Number(p.get('expires_in') || 0),
      scope: p.get('scope') || '',
    },
  }
  // Scrub the fragment so tokens don't linger in the address bar / history.
  history.replaceState(null, '', window.location.pathname + window.location.search)
  if (!result.connected && !result.error) return null
  return result
}

// Fetch normalised stats for a connected provider through the proxy.
export async function fetchProfile(provider, accessToken, extra = {}) {
  const qs = new URLSearchParams({ provider, ...extra })
  const res = await fetch(`/api/profile?${qs}`, { headers: { Authorization: `Bearer ${accessToken}` } })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || data.error || 'Could not load profile')
  return data
}
