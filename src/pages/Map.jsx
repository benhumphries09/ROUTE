import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Route as RouteIcon, Navigation, Clock, Gauge, Sparkles, Zap, ArrowRight, MapPin } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { CITY_BY_ID, buildLegs, optimiseRoute } from '../store/data'
import { Card, Stat, Badge, Button, Empty } from '../components/ui'

const W = 620
const H = 760
const PAD = 80

// Project lat/lng of the tour cities into the SVG box.
function useProjection(nodes) {
  return useMemo(() => {
    const all = Object.values(CITY_BY_ID)
    const lats = all.map((c) => c.lat)
    const lngs = all.map((c) => c.lng)
    const latMin = Math.min(...lats), latMax = Math.max(...lats)
    const lngMin = Math.min(...lngs), lngMax = Math.max(...lngs)
    const project = (c) => ({
      x: PAD + ((c.lng - lngMin) / (lngMax - lngMin || 1)) * (W - 2 * PAD),
      y: PAD + ((latMax - c.lat) / (latMax - latMin || 1)) * (H - 2 * PAD),
    })
    return nodes.map((n) => ({ ...n, ...project(n) }))
  }, [nodes])
}

export default function MapPage() {
  const { state, applyRouteOrder } = useApp()
  const navigate = useNavigate()
  const { shows } = state

  // Tour nodes in current (date) order, enriched with city geo.
  const nodes = useMemo(
    () =>
      shows
        .map((sh) => {
          const city = CITY_BY_ID[sh.cityId]
          return city ? { showId: sh.id, cityName: sh.cityName, status: sh.status, ...city } : null
        })
        .filter(Boolean),
    [shows],
  )

  const points = useProjection(nodes)
  const { legs, totalKm, totalHours } = useMemo(() => buildLegs(nodes), [nodes])

  const optimised = useMemo(() => optimiseRoute(nodes), [nodes])
  const optStats = useMemo(() => buildLegs(optimised), [optimised])
  const savedKm = Math.max(0, totalKm - optStats.totalKm)
  const savedHours = Math.max(0, totalHours - optStats.totalHours)
  const longest = legs.length ? legs.reduce((a, b) => (b.km > a.km ? b : a)) : null

  if (nodes.length < 2) {
    return (
      <div>
        <PageHead />
        <Empty icon={RouteIcon} title={nodes.length === 0 ? 'No route yet' : 'Add another show'}>
          {nodes.length === 0
            ? 'Add at least two shows and ROUTE maps your tour, calculates the drive, and finds the least-driving order.'
            : 'One more show and the optimiser can plot the smartest path across the country.'}
        </Empty>
        <div className="mt-6 flex justify-center">
          <Button variant="accent" onClick={() => navigate('/plan')}>
            <MapPin className="h-4 w-4" /> Plan a show
          </Button>
        </div>
      </div>
    )
  }

  const handleOptimise = () => applyRouteOrder(optimised.map((n) => n.showId))
  const fmtHrs = (h) => {
    const hh = Math.floor(h)
    const mm = Math.round((h - hh) * 60)
    return hh > 0 ? `${hh}h ${mm}m` : `${mm}m`
  }
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')

  return (
    <div>
      <PageHead />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Tour Stops" value={nodes.length} />
        <Stat label="Total Distance" value={`${totalKm.toLocaleString()} km`} accent="text-cyan-300" />
        <Stat label="Driving Time" value={fmtHrs(totalHours)} accent="text-fuchsia-300" />
        <Stat label="Longest Leg" value={longest ? `${longest.km} km` : '—'} sub={longest ? `${longest.from.city} → ${longest.to.city}` : ''} />
      </div>

      {savedKm > 30 && (
        <Card className="mb-6 overflow-hidden">
          <div className="relative flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-cyan-500/10" />
            <div className="relative flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-glow">
                <Zap className="h-5 w-5 text-black" />
              </span>
              <div>
                <div className="font-display text-lg font-bold">Smarter route available</div>
                <div className="text-sm text-neutral-400">
                  Reorder your stops to cut <span className="font-semibold text-cyan-300">{savedKm.toLocaleString()} km</span> and{' '}
                  <span className="font-semibold text-fuchsia-300">{fmtHrs(savedHours)}</span> of driving — same dates, less road.
                </div>
              </div>
            </div>
            <Button variant="accent" onClick={handleOptimise} className="relative">
              <Sparkles className="h-4 w-4" /> Optimise route
            </Button>
          </div>
        </Card>
      )}
      {savedKm <= 30 && (
        <Card className="mb-6 flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15">
            <Sparkles className="h-4 w-4 text-emerald-300" />
          </span>
          <div className="text-sm text-neutral-300">
            <span className="font-semibold text-emerald-300">Route optimised.</span> Your stops are already in the most efficient order.
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        {/* The map */}
        <Card className="overflow-hidden p-3 lg:col-span-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
            <defs>
              <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="50%" stopColor="#e879f9" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
              <radialGradient id="nodeGlow">
                <stop offset="0%" stopColor="#e879f9" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#e879f9" stopOpacity="0" />
              </radialGradient>
              <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>

            {/* faint dot grid */}
            {Array.from({ length: 11 }).map((_, r) =>
              Array.from({ length: 9 }).map((__, c) => (
                <circle key={`${r}-${c}`} cx={40 + c * 70} cy={40 + r * 68} r={1} fill="rgba(255,255,255,0.06)" />
              )),
            )}

            {/* route line */}
            <path d={linePath} fill="none" stroke="url(#routeGrad)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1} className="animate-dash" style={{ filter: 'drop-shadow(0 0 6px rgba(232,121,249,0.5))' }} />

            {/* nodes */}
            {points.map((p, i) => {
              const confirmed = p.status === 'Confirmed'
              return (
                <g key={p.showId}>
                  <circle cx={p.x} cy={p.y} r={26} fill="url(#nodeGlow)" />
                  <circle cx={p.x} cy={p.y} r={13} fill="#0b0712" stroke={confirmed ? '#22d3ee' : '#fbbf24'} strokeWidth={2.5} />
                  <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={12} fontWeight="700" fill="#fff">{i + 1}</text>
                  <text x={p.x + 22} y={p.y - 4} fontSize={15} fontWeight="700" fill="#fff" className="font-display">{p.city}</text>
                  <text x={p.x + 22} y={p.y + 13} fontSize={11} fill={confirmed ? '#67e8f9' : '#fcd34d'}>{p.status}</text>
                </g>
              )
            })}
          </svg>
        </Card>

        {/* Leg-by-leg */}
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4 font-semibold">
            <Navigation className="h-4 w-4 text-cyan-400" /> Leg by leg
          </div>
          <div className="divide-y divide-white/5">
            {legs.map((l, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/5 text-xs font-bold text-neutral-400">{i + 1}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 truncate text-sm font-medium">
                    {l.from.city} <ArrowRight className="h-3 w-3 text-neutral-600" /> {l.to.city}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-neutral-500">
                    <span className="flex items-center gap-1"><Gauge className="h-3 w-3" /> {l.km} km</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {l.drive.label}</span>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between px-5 py-3.5 text-sm">
              <span className="font-semibold text-neutral-300">Total</span>
              <span className="font-bold"><span className="text-cyan-300">{totalKm.toLocaleString()} km</span> · <span className="text-fuchsia-300">{fmtHrs(totalHours)}</span></span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

function PageHead() {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 text-sm text-neutral-500">
        <RouteIcon className="h-4 w-4 text-cyan-400" /> Route Map
      </div>
      <h1 className="mt-1 text-3xl font-black tracking-tight text-gradient">Map the run</h1>
      <p className="mt-1 text-neutral-400">See the whole tour on the map, count the kilometres, and let ROUTE find the smartest order.</p>
    </div>
  )
}
