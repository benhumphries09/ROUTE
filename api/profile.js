// GET /api/profile?provider=spotify|google|meta  (Authorization: Bearer <token>)
// Proxies the connected platform's API and returns a normalised profile so the
// client never calls the platform directly (avoids CORS and keeps any future
// secret-signed calls server-side). Optional query params:
//   spotify: artistId=<spotify artist id>  → followers + popularity + genres
//
// NOTE on geography: none of these public endpoints return listeners-by-city.
// Spotify city data lives only in Spotify for Artists (CSV import in ROUTE);
// YouTube needs the Analytics API geography report; Instagram needs
// audience_city insights on a Business account. Those are deliberately left as
// follow-ups — this endpoint covers the headline stats the public APIs expose.

import { getProvider } from './_lib/providers.js'

const bearer = (req) => (req.headers.authorization || '').replace(/^Bearer\s+/i, '')

async function spotify(token, artistId) {
  const out = { platform: 'spotify' }
  const me = await fetch('https://api.spotify.com/v1/me', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json())
  out.displayName = me.display_name
  out.followers = me.followers?.total
  const top = await fetch('https://api.spotify.com/v1/me/top/artists?limit=10', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json())
  out.genres = [...new Set((top.items || []).flatMap((a) => a.genres || []))].slice(0, 6)
  if (artistId) {
    const a = await fetch(`https://api.spotify.com/v1/artists/${artistId}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json())
    if (a && a.id) {
      out.artistName = a.name
      out.followers = a.followers?.total
      out.popularity = a.popularity
      out.genres = a.genres?.length ? a.genres : out.genres
    }
  }
  return out
}

async function youtube(token) {
  const data = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&mine=true',
    { headers: { Authorization: `Bearer ${token}` } },
  ).then((r) => r.json())
  const ch = data.items?.[0]
  if (!ch) return { platform: 'youtube', error: data.error?.message || 'No channel found' }
  return {
    platform: 'youtube',
    channelTitle: ch.snippet?.title,
    subscribers: Number(ch.statistics?.subscriberCount || 0),
    views: Number(ch.statistics?.viewCount || 0),
    videos: Number(ch.statistics?.videoCount || 0),
  }
}

async function meta(token) {
  // Resolve the Instagram Business account behind the user's first Page.
  const pages = await fetch(`https://graph.facebook.com/v19.0/me/accounts?fields=instagram_business_account,name&access_token=${token}`).then((r) => r.json())
  const page = pages.data?.find((p) => p.instagram_business_account)
  if (!page) return { platform: 'instagram', error: 'No Instagram Business account linked to a Facebook Page.' }
  const igId = page.instagram_business_account.id
  const ig = await fetch(`https://graph.facebook.com/v19.0/${igId}?fields=username,followers_count,media_count&access_token=${token}`).then((r) => r.json())
  return {
    platform: 'instagram',
    username: ig.username,
    followers: ig.followers_count,
    media: ig.media_count,
    igUserId: igId,
  }
}

export default async function handler(req, res) {
  const name = req.query.provider
  const provider = getProvider(name)
  if (!provider) return res.status(400).json({ error: 'unknown_provider' })
  const token = bearer(req)
  if (!token) return res.status(401).json({ error: 'missing_token', message: 'Send the access token as a Bearer header.' })

  try {
    let data
    if (name === 'spotify') data = await spotify(token, req.query.artistId)
    else if (name === 'google') data = await youtube(token)
    else if (name === 'meta') data = await meta(token)
    res.status(200).json(data)
  } catch (err) {
    res.status(502).json({ error: 'upstream_failed', message: err.message })
  }
}
