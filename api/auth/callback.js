// GET /api/auth/callback?provider=...&code=...&state=...
// Verifies the signed state, exchanges the code for tokens server-side (so the
// client secret never touches the browser), then redirects back to the app's
// /connections page with the token payload in the URL fragment.
//
// The fragment (#...) is never sent to a server, so the token isn't logged in
// transit; the SPA reads it from location.hash and stores it. This is the
// pragmatic, DB-free approach that matches ROUTE's localStorage architecture.
// PRODUCTION UPGRADE: swap this for an httpOnly session cookie + a token store
// (e.g. Vercel KV) so access tokens never reach client JS at all.

import { getProvider, verifyState, exchangeCode, redirectUri, appUrl } from '../_lib/providers.js'

export default async function handler(req, res) {
  const name = req.query.provider
  const provider = getProvider(name)
  const back = (frag) => {
    res.writeHead(302, { Location: `${appUrl(req)}/connections#${frag}` })
    res.end()
  }

  if (!provider) return back(`error=unknown_provider`)
  if (req.query.error) return back(`error=${encodeURIComponent(req.query.error)}&provider=${name}`)

  const valid = verifyState(req.query.state)
  if (!valid || valid.provider !== name) return back(`error=bad_state&provider=${name}`)

  try {
    const tokens = await exchangeCode(provider, req.query.code, redirectUri(req, name))
    const payload = new URLSearchParams({
      provider: name,
      access_token: tokens.access_token || '',
      refresh_token: tokens.refresh_token || '',
      expires_in: String(tokens.expires_in || ''),
      scope: tokens.scope || provider.scope,
    })
    return back(`connected=${name}&${payload}`)
  } catch (err) {
    return back(`error=${encodeURIComponent(err.message || 'exchange_failed')}&provider=${name}`)
  }
}
