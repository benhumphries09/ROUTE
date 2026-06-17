import { useNavigate } from 'react-router-dom'
import { Flame, TrendingUp, Users, ArrowRight } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { recommendCapacity, forecastCity } from '../store/data'
import { Card, Stat, Badge, Button, ScoreRing, ProgressBar, SectionTitle, fmtNum, fmtMoney } from '../components/ui'

function heatColor(score) {
  if (score >= 85) return 'from-rose-500/30 to-orange-500/20 border-rose-500/40'
  if (score >= 70) return 'from-amber-500/25 to-yellow-500/15 border-amber-500/30'
  if (score >= 55) return 'from-sky-500/20 to-indigo-500/15 border-sky-500/30'
  return 'from-white/5 to-white/0 border-white/10'
}

export default function Demand() {
  const { state } = useApp()
  const navigate = useNavigate()
  const { artist, audience, listenerGeo } = state
  const liveConnections = Object.keys(state.integrations || {}).length

  const totalListeners = audience.reduce((s, c) => s + c.listeners, 0)
  const avgEngagement = Math.round(audience.reduce((s, c) => s + c.engagement, 0) / audience.length)

  // Recommendation table for top cities.
  const recommendations = audience.map((c) => {
    const rec = recommendCapacity(c)
    const f = forecastCity(c, rec.recommendedCapacity)
    return { ...c, rec, f }
  })

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <Flame className="h-4 w-4 text-rose-400" /> Fan Demand Engine
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-gradient">Where your fans want you</h1>
          <p className="mt-1 text-neutral-400">
            {artist.audienceSource === 'import' && listenerGeo
              ? `Based on ${artist.name}'s real ${listenerGeo.source} data across ${listenerGeo.rows.length} cities${liveConnections ? ` · ${liveConnections} live connection${liveConnections > 1 ? 's' : ''}` : ''}.`
              : `Based on ${artist.name}'s audience across ${Object.keys(artist.connected).length || liveConnections} connected platform${(Object.keys(artist.connected).length || liveConnections) === 1 ? '' : 's'}.`}
          </p>
        </div>
        <Button variant="accent" onClick={() => navigate('/plan')}>
          Plan a tour <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Monthly Listeners" value={fmtNum(artist.monthlyListeners)} sub="across platforms" />
        <Stat label="Reachable Fans" value={fmtNum(totalListeners)} sub="in known markets" accent="text-cyan-300" />
        <Stat label="Avg Engagement" value={`${avgEngagement}%`} sub="audience activity" accent="text-emerald-300" />
        <Stat label="Markets" value={audience.length} sub="with measurable demand" />
      </div>

      <SectionTitle sub="Demand score blends local reach and engagement. Hotter = stronger pull.">
        Audience Heat Map
      </SectionTitle>
      <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {audience.map((c, i) => (
          <Card key={c.id} className={`bg-gradient-to-br ${heatColor(c.demandScore)} p-5`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold">{c.city}</span>
                  {i === 0 && <Badge tone="red">Hottest</Badge>}
                </div>
                <div className="text-xs text-neutral-400">{c.country}</div>
              </div>
              <ScoreRing value={c.demandScore} size={64} stroke={6} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="flex items-center gap-1 text-xs text-neutral-400">
                  <Users className="h-3 w-3" /> Listeners
                </div>
                <div className="font-semibold">{fmtNum(c.listeners)}</div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-xs text-neutral-400">
                  <TrendingUp className="h-3 w-3" /> Engagement
                </div>
                <div className="font-semibold">{c.engagement}%</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <SectionTitle sub="Recommended plays at the ideal capacity for each market.">Best Cities To Tour</SectionTitle>
      <Card className="overflow-hidden">
        <div className="hidden grid-cols-12 gap-2 border-b border-white/10 px-5 py-3 text-xs uppercase tracking-wider text-neutral-500 md:grid">
          <div className="col-span-3">City</div>
          <div className="col-span-2">Est. Tickets</div>
          <div className="col-span-2">Revenue</div>
          <div className="col-span-2">Profit</div>
          <div className="col-span-2">Confidence</div>
          <div className="col-span-1"></div>
        </div>
        {recommendations.map((r) => (
          <div
            key={r.id}
            className="grid grid-cols-2 items-center gap-3 border-b border-white/5 px-5 py-4 last:border-0 md:grid-cols-12"
          >
            <div className="col-span-2 md:col-span-3">
              <div className="font-semibold">{r.city}</div>
              <div className="text-xs text-neutral-500">
                Demand {r.demandScore} · ~{fmtNum(r.rec.recommendedCapacity)} cap
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="text-xs text-neutral-500 md:hidden">Tickets</div>
              <div className="font-medium">{fmtNum(r.f.expectedTickets)}</div>
            </div>
            <div className="md:col-span-2">
              <div className="text-xs text-neutral-500 md:hidden">Revenue</div>
              <div className="font-medium">{fmtMoney(r.f.revenue)}</div>
            </div>
            <div className="md:col-span-2">
              <div className="text-xs text-neutral-500 md:hidden">Profit</div>
              <div className={`font-semibold ${r.f.profit > 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {fmtMoney(r.f.profit)}
              </div>
            </div>
            <div className="col-span-2 md:col-span-2">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-neutral-500 md:hidden">Confidence</span>
                <span className="font-medium">{r.f.confidence}%</span>
              </div>
              <ProgressBar value={r.f.confidence} tone={r.f.confidence >= 80 ? 'green' : 'amber'} />
            </div>
            <div className="col-span-2 flex justify-end md:col-span-1">
              <Button size="sm" variant="ghost" onClick={() => navigate('/plan', { state: { cityId: r.id } })}>
                Plan
              </Button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}
