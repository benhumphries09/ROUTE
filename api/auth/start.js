// GET /api/auth/start?provider=spotify|google|meta
// Builds the provider's consent URL and 302-redirects the user to it.
// If the provider's credentials aren't configured yet, returns a clear JSON
// message so the UI can prompt the operator to add API keys.

import { getProvider, isConfigured, credentials, redirectUri, signState } from '../_lib/providers.js'

export default function handler(req, res) {
  const name = req.query.provider
  const provider = getProvider(name)
  if (!provider) {
    res.status(400).json({ error: 'unknown_provider', message: `Unknown provider "${name}".` })
    return
  }
  if (!isConfigured(provider)) {
    res.status(503).json({
      error: 'not_configured',
      provider: name,
      message: `${provider.label} isn't connected yet. Add ${provider.clientIdEnv} and ${provider.clientSecretEnv} to your environment to enable live connect.`,
    })
    return
  }

  const { clientId } = credentials(provider)
  const redirect = redirectUri(req, name)
  const state = signState({ provider: name })

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirect,
    scope: provider.scope,
    state,
    ...provider.extraAuthParams,
  })

  res.writeHead(302, { Location: `${provider.authorizeUrl}?${params}` })
  res.end()
}
