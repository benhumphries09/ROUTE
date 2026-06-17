import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Music2, Check, Sparkles } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { PLATFORMS, GENRES } from '../store/data'
import { Button, Card } from '../components/ui'

// Plausible seed figures per platform so the demand engine has data to model.
const PLATFORM_SEED = {
  spotify: 42000,
  instagram: 28000,
  tiktok: 65000,
  youtube: 12000,
}

export default function Onboarding() {
  const { connectArtist, loadDemoTour } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [genre, setGenre] = useState('Indie')
  const [connected, setConnected] = useState({})

  const toggle = (id) =>
    setConnected((c) => {
      const next = { ...c }
      if (next[id]) delete next[id]
      else next[id] = PLATFORM_SEED[id]
      return next
    })

  const totalListeners = Object.entries(connected).reduce(
    (sum, [id, v]) => sum + (id === 'spotify' ? v : Math.round(v * 0.35)),
    0,
  )
  const canGo = name.trim() && Object.keys(connected).length > 0

  const submit = () => {
    connectArtist({
      name: name.trim(),
      genre,
      monthlyListeners: Math.max(8000, totalListeners),
      engagement: 0.55 + Math.min(0.4, Object.keys(connected).length * 0.1),
      connected,
    })
    navigate('/demand')
  }

  const tryDemo = () => {
    loadDemoTour()
    navigate('/dashboard')
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12 text-white">
      <div className="w-full max-w-xl animate-fade-up">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 bg-[length:200%_auto] shadow-glow animate-gradient">
            <Music2 className="h-5 w-5 text-black" />
          </span>
          <div>
            <div className="text-2xl font-black tracking-tight text-gradient font-display">ROUTE</div>
            <div className="text-sm text-neutral-500">The operating system for touring artists</div>
          </div>
        </div>

        <Card className="p-6">
          <h1 className="text-xl font-bold">Connect your artist data</h1>
          <p className="mt-1 text-sm text-neutral-400">
            ROUTE analyses your audience to show you exactly where to tour. Connect a platform to begin.
          </p>

          <label className="mt-6 block text-xs uppercase tracking-wider text-neutral-500">Artist / Band name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. The Beths"
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-neutral-600 focus:border-white/30 focus:outline-none"
          />

          <label className="mt-5 block text-xs uppercase tracking-wider text-neutral-500">Genre</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${
                  genre === g ? 'border-white bg-white text-black' : 'border-white/10 text-neutral-300 hover:border-white/30'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <label className="mt-6 block text-xs uppercase tracking-wider text-neutral-500">Connect platforms</label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {PLATFORMS.map((p) => {
              const on = !!connected[p.id]
              return (
                <button
                  key={p.id}
                  onClick={() => toggle(p.id)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                    on ? 'border-white/30 bg-white/[0.08]' : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                      {p.name}
                    </div>
                    <div className="text-xs text-neutral-500">{p.metric}</div>
                  </div>
                  {on && <Check className="h-4 w-4 text-emerald-400" />}
                </button>
              )
            })}
          </div>

          <Button onClick={submit} disabled={!canGo} variant="accent" size="lg" className="mt-7 w-full">
            <Sparkles className="h-4 w-4" />
            Analyse my audience
          </Button>
          {!canGo && (
            <p className="mt-2 text-center text-xs text-neutral-600">Enter a name and connect at least one platform.</p>
          )}
        </Card>

        <div className="mt-5 space-y-1.5 text-center text-sm text-neutral-500">
          <div>
            Have real numbers?{' '}
            <button onClick={() => navigate('/connections')} className="font-semibold text-gradient hover:opacity-80">
              Connect platforms & import your audience
            </button>
          </div>
          <div>
            Just want a look around?{' '}
            <button onClick={tryDemo} className="font-semibold text-gradient hover:opacity-80">
              Explore a sample tour
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
