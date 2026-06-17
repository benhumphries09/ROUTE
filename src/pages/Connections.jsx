import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plug, Link2, Upload, FileText, CheckCircle2, AlertTriangle, X,
  MapPin, Sparkles, RefreshCw, Unplug, ShieldCheck,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import { GENRES, parseListenerCSV } from '../store/data'
import { CONNECT_PLATFORMS, startConnect, readConnectionFragment, fetchProfile } from '../store/platforms'
import { Card, Button, Badge, SectionTitle, Empty, fmtNum } from '../components/ui'

export default function Connections() {
  const { state, setIntegration, removeIntegration, importListenerGeo, applyRealAudience } = useApp()
  const navigate = useNavigate()
  const [notice, setNotice] = useState(null) // { tone, text }
  const [busy, setBusy] = useState(null) // provider id currently connecting

  // Handle the OAuth callback fragment (#connected=… or #error=…) on mount.
  useEffect(() => {
    const r = readConnectionFragment()
    if (!r) return
    if (r.error) {
      setNotice({ tone: 'red', text: `Connection failed: ${decodeURIComponent(r.error)}` })
      return
    }
    if (r.connected) {
      const platform = CONNECT_PLATFORMS.find((p) => p.provider === r.connected)
      const id = platform?.id || r.connected
      setIntegration(id, { provider: r.connected, connectedAt: new Date().toISOString(), tokens: r.tokens })
      setNotice({ tone: 'green', text: `${platform?.name || r.connected} connected. Fetching stats…` })
      // Pull headline stats through the proxy.
      fetchProfile(r.connected, r.tokens.accessToken)
        .then((profile) => {
          setIntegration(id, { profile })
          setNotice({ tone: 'green', text: `${platform?.name || r.connected} connected.` })
        })
        .catch((err) => setNotice({ tone: 'amber', text: `${platform?.name || r.connected} connected, but stats failed: ${err.message}` }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const connect = async (provider) => {
    setBusy(provider)
    const res = await startConnect(provider)
    setBusy(null)
    if (!res.ok) setNotice({ tone: res.notConfigured ? 'amber' : 'red', text: res.message })
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <Plug className="h-4 w-4" /> Data & Connections
        </div>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-gradient font-display sm:text-4xl">
          Connect your real audience
        </h1>
        <p className="mt-2 max-w-2xl text-neutral-400">
          Link your platforms for live stats, and import your Spotify for Artists city data so ROUTE plans the tour from
          your <span className="text-white">real</span> numbers — not estimates.
        </p>
      </div>

      {notice && (
        <Card className={`mb-6 flex items-start gap-3 p-4 ${notice.tone === 'red' ? 'border-rose-500/30' : notice.tone === 'amber' ? 'border-amber-500/30' : 'border-emerald-500/30'}`}>
          {notice.tone === 'green' ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" /> : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />}
          <p className="text-sm text-neutral-200">{notice.text}</p>
          <button onClick={() => setNotice(null)} className="ml-auto text-neutral-500 hover:text-white"><X className="h-4 w-4" /></button>
        </Card>
      )}

      {/* Live platform connections */}
      <SectionTitle sub="OAuth into each platform for live follower, subscriber and genre data.">
        Live platforms
      </SectionTitle>
      <div className="grid gap-4 sm:grid-cols-3">
        {CONNECT_PLATFORMS.map((p) => {
          const conn = state.integrations[p.id]
          const profile = conn?.profile
          return (
            <Card key={p.id} className="flex flex-col p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                  {p.name}
                </div>
                {conn ? <Badge tone="green"><CheckCircle2 className="h-3 w-3" /> Connected</Badge> : <Badge tone="neutral">Not linked</Badge>}
              </div>
              <p className="mt-1 text-xs text-neutral-500">{p.metric}</p>

              <div className="mt-4 flex-1">
                {profile ? (
                  <div className="space-y-1.5 text-sm">
                    {profile.error && <p className="text-amber-300">{profile.error}</p>}
                    {profile.followers != null && <Row label="Followers" value={fmtNum(profile.followers)} />}
                    {profile.subscribers != null && <Row label="Subscribers" value={fmtNum(profile.subscribers)} />}
                    {profile.views != null && <Row label="Total views" value={fmtNum(profile.views)} />}
                    {profile.media != null && <Row label="Posts" value={fmtNum(profile.media)} />}
                    {profile.popularity != null && <Row label="Popularity" value={`${profile.popularity}/100`} />}
                    {profile.username && <Row label="Handle" value={`@${profile.username}`} />}
                    {profile.channelTitle && <Row label="Channel" value={profile.channelTitle} />}
                    {profile.genres?.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {profile.genres.slice(0, 4).map((g) => <Badge key={g} tone="violet">{g}</Badge>)}
                      </div>
                    )}
                  </div>
                ) : conn ? (
                  <p className="text-sm text-neutral-500">Connected — no stats loaded yet.</p>
                ) : (
                  <p className="text-sm text-neutral-600">Link to pull live numbers into your profile.</p>
                )}
              </div>

              <div className="mt-4">
                {conn ? (
                  <Button variant="ghost" size="sm" className="w-full" onClick={() => removeIntegration(p.id)}>
                    <Unplug className="h-4 w-4" /> Disconnect
                  </Button>
                ) : (
                  <Button variant="accent" size="sm" className="w-full" disabled={busy === p.provider} onClick={() => connect(p.provider)}>
                    <Link2 className="h-4 w-4" /> {busy === p.provider ? 'Opening…' : `Connect ${p.name}`}
                  </Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-3 flex items-start gap-2 text-xs text-neutral-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Secrets stay on the server; ROUTE only receives access tokens. Live connect needs the backend running
          (<code className="text-neutral-400">vercel dev</code>) with API keys set — see <code className="text-neutral-400">CONNECT_SETUP.md</code>.
          The city import below works without any keys.
        </span>
      </div>

      {/* Spotify for Artists import */}
      <div className="mt-10">
        <SectionTitle sub="The accurate “where to tour” signal. Export ‘Where people listen’ from Spotify for Artists.">
          Import listener cities
        </SectionTitle>
        <ImportPanel
          listenerGeo={state.listenerGeo}
          artistName={state.artist.name}
          artistGenre={state.artist.genre}
          onImport={importListenerGeo}
          onApply={(opts) => { applyRealAudience(opts); navigate('/demand') }}
        />
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-neutral-500">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  )
}

function ImportPanel({ listenerGeo, artistName, artistGenre, onImport, onApply }) {
  const fileRef = useRef(null)
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState(null) // { rows, total, matched, unmatched }
  const [name, setName] = useState(artistName || '')
  const [genre, setGenre] = useState(artistGenre || 'Indie')

  const runParse = (raw) => {
    const result = parseListenerCSV(raw)
    setParsed(result.rows.length ? result : { rows: [], total: 0, matched: 0, unmatched: 0, empty: true })
  }

  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { const t = String(reader.result || ''); setText(t); runParse(t) }
    reader.readAsText(file)
  }

  const apply = () => {
    if (!parsed?.rows.length) return
    onImport({ rows: parsed.rows, total: parsed.total, source: 'Spotify for Artists' })
    onApply({ name: name.trim() || undefined, genre })
  }

  return (
    <Card className="p-5">
      <div className="grid gap-5 md:grid-cols-2">
        {/* Input side */}
        <div>
          <div
            onClick={() => fileRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-8 text-center transition hover:border-neon-fuchsia/40 hover:bg-white/[0.04]"
          >
            <Upload className="mb-2 h-6 w-6 text-neutral-400" />
            <p className="text-sm font-medium text-neutral-200">Drop or choose a CSV</p>
            <p className="mt-0.5 text-xs text-neutral-500">Spotify for Artists → Audience → Where people listen</p>
            <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" className="hidden" onChange={onFile} />
          </div>

          <p className="mt-4 mb-1.5 text-xs uppercase tracking-wider text-neutral-500">…or paste rows</p>
          <textarea
            value={text}
            onChange={(e) => { setText(e.target.value); runParse(e.target.value) }}
            placeholder={'Auckland, 24500\nWellington, 15200\nChristchurch, 9100'}
            rows={5}
            className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:border-white/30 focus:outline-none"
          />
        </div>

        {/* Preview side */}
        <div>
          {!parsed || parsed.empty ? (
            <Empty icon={MapPin} title={parsed?.empty ? 'No cities found' : 'No data yet'}>
              {parsed?.empty
                ? 'Make sure each row has a city and a listener number.'
                : 'Upload or paste your city list to preview the demand model.'}
            </Empty>
          ) : (
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                <Badge tone="blue">{fmtNum(parsed.total)} listeners</Badge>
                <Badge tone="green">{parsed.matched} mapped to venues</Badge>
                {parsed.unmatched > 0 && <Badge tone="amber">{parsed.unmatched} new cities</Badge>}
              </div>
              <div className="max-h-56 overflow-y-auto rounded-xl border border-white/10">
                <table className="w-full text-sm">
                  <tbody>
                    {parsed.rows.slice(0, 30).map((r) => (
                      <tr key={r.id} className="border-b border-white/5 last:border-0">
                        <td className="px-3 py-1.5 text-neutral-200">
                          {r.city}
                          {!r.known && <span className="ml-1.5 text-[10px] text-amber-400/80">new</span>}
                        </td>
                        <td className="px-3 py-1.5 text-right font-medium text-white">{fmtNum(r.listeners)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Apply controls */}
      <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="block text-xs uppercase tracking-wider text-neutral-500">Artist / Band name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. The Beths"
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:border-white/30 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-neutral-500">Genre</label>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="mt-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
          >
            {GENRES.map((g) => <option key={g} value={g} className="bg-neutral-900">{g}</option>)}
          </select>
        </div>
        <Button variant="accent" disabled={!parsed?.rows.length} onClick={apply}>
          <Sparkles className="h-4 w-4" /> Build demand from real data
        </Button>
      </div>

      {listenerGeo && (
        <div className="mt-3 flex items-center gap-2 text-xs text-emerald-300/90">
          <RefreshCw className="h-3.5 w-3.5" />
          Active source: {listenerGeo.source} · {fmtNum(listenerGeo.total)} listeners across {listenerGeo.rows.length} cities
          · imported {new Date(listenerGeo.importedAt).toLocaleDateString('en-NZ')}
        </div>
      )}
    </Card>
  )
}
