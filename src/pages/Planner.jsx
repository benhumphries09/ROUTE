import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Check, Star, Phone, Mail, Sparkles, Gauge, ShieldCheck, Plus } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { CAPACITY_BANDS, recommendCapacity, matchVenues } from '../store/data'
import { Card, Badge, Button, ScoreRing, ProgressBar, SectionTitle, fmtNum, fmtMoney, fmtDateShort } from '../components/ui'

const riskTone = { Low: 'green', Medium: 'amber', High: 'red' }
const profitTone = { High: 'green', Medium: 'amber', Low: 'red' }

export default function Planner() {
  const { state, addShow } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const presetCity = location.state?.cityId

  const [cityId, setCityId] = useState(presetCity || state.audience[0]?.id)
  const [bandId, setBandId] = useState(null)
  const [added, setAdded] = useState({})

  const cityAudience = state.audience.find((c) => c.id === cityId)
  const rec = cityAudience ? recommendCapacity(cityAudience) : null
  const band = CAPACITY_BANDS.find((b) => b.id === bandId)
  const venues = band ? matchVenues(cityId, cityAudience, band, state.artist.genre) : []

  const handleAdd = (venue, date) => {
    const id = addShow({ cityId, cityName: cityAudience.city, venue, date })
    setAdded((a) => ({ ...a, [venue.id]: id }))
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Sparkles className="h-4 w-4 text-cyan-400" /> Tour Planner
        </div>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-gradient">Build your route</h1>
        <p className="mt-1 text-neutral-400">Pick a city, set your draw, and ROUTE finds the best venues.</p>
      </div>

      {/* Step 1 — City */}
      <SectionTitle sub="Ranked by demand. Pick where to play.">1 · Select a city</SectionTitle>
      <div className="mb-8 flex flex-wrap gap-2">
        {state.audience.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCityId(c.id)
              setBandId(null)
            }}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition ${
              cityId === c.id ? 'border-white bg-white text-black' : 'border-white/10 text-neutral-300 hover:border-white/30'
            }`}
          >
            <span className="font-semibold">{c.city}</span>
            <Badge tone={cityId === c.id ? 'neutral' : 'violet'} className={cityId === c.id ? '!bg-black/10 !text-black !border-black/10' : ''}>
              {c.demandScore}
            </Badge>
          </button>
        ))}
      </div>

      {/* Capacity recommendation */}
      {rec && (
        <Card className="mb-8 bg-gradient-to-br from-indigo-500/10 to-cyan-500/5 p-6">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Gauge className="h-4 w-4 text-cyan-400" /> Capacity Recommendation Engine — {cityAudience.city}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-neutral-500">Recommended</div>
              <div className="text-2xl font-bold">{fmtNum(rec.recommendedCapacity)}</div>
              <div className="text-xs text-neutral-500">capacity</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-neutral-500">Expected</div>
              <div className="text-2xl font-bold">{fmtNum(rec.expectedAttendance)}</div>
              <div className="text-xs text-neutral-500">attendance</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-neutral-500">Capacity Filled</div>
              <div className="text-2xl font-bold text-emerald-300">{rec.fill}%</div>
              <div className="mt-1"><ProgressBar value={rec.fill} tone="green" /></div>
            </div>
            <div className="flex gap-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-neutral-500">Risk</div>
                <Badge tone={riskTone[rec.risk]} className="mt-1">{rec.risk}</Badge>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-neutral-500">Profit</div>
                <Badge tone={profitTone[rec.profitability]} className="mt-1"><ShieldCheck className="h-3 w-3" />{rec.profitability}</Badge>
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-neutral-400">
            ROUTE suggests the <span className="font-semibold text-white">{rec.band.label}</span> band — sized to fill the room
            for atmosphere and profit, not the biggest stage you can book.
          </p>
        </Card>
      )}

      {/* Step 2 — Capacity band */}
      <SectionTitle sub="What can you realistically sell?">2 · Choose audience size</SectionTitle>
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CAPACITY_BANDS.map((b) => {
          const isRec = rec?.band.id === b.id
          return (
            <button
              key={b.id}
              onClick={() => setBandId(b.id)}
              className={`relative rounded-xl border px-4 py-4 text-center transition ${
                bandId === b.id ? 'border-cyan-400 bg-cyan-500/10' : 'border-white/10 hover:border-white/30'
              }`}
            >
              {isRec && <span className="absolute -top-2 left-1/2 -translate-x-1/2"><Badge tone="green">Recommended</Badge></span>}
              <div className="text-lg font-bold">{b.label}</div>
              <div className="text-xs text-neutral-500">capacity</div>
            </button>
          )
        })}
      </div>

      {/* Step 3 — Venue matches */}
      {band && (
        <>
          <SectionTitle sub={`Top venue matches in ${cityAudience.city} for ${band.label} capacity.`}>
            3 · Best venue matches
          </SectionTitle>
          <div className="space-y-4">
            {venues.slice(0, 5).map((v) => {
              const isAdded = added[v.id]
              return (
                <Card key={v.id} className="p-5">
                  <div className="flex flex-col gap-5 md:flex-row md:items-start">
                    <div className="flex items-center gap-4 md:w-48 md:flex-col md:items-start">
                      <ScoreRing value={v.matchScore} size={72} label="Match" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold">{v.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-neutral-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {v.rating} · {fmtNum(v.cap)} cap
                        </div>
                      </div>
                    </div>

                    <div className="flex-1">
                      <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                        <Field label="Hire cost" value={fmtMoney(v.hire)} />
                        <Field label="Exp. tickets" value={fmtNum(v.forecast.expectedTickets)} />
                        <Field label="Est. revenue" value={fmtMoney(v.forecast.revenue)} />
                        <Field
                          label="Est. profit"
                          value={fmtMoney(v.forecast.revenue - v.forecast.productionCost - v.hire)}
                          tone={v.forecast.revenue - v.forecast.productionCost - v.hire > 0 ? 'text-emerald-300' : 'text-rose-300'}
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {v.reasons.map((r) => (
                          <Badge key={r} tone="blue">{r}</Badge>
                        ))}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-neutral-400">
                        <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {v.manager}</span>
                        <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {v.phone}</span>
                      </div>

                      <div className="mt-4">
                        <div className="mb-2 text-xs uppercase tracking-wider text-neutral-500">Available dates</div>
                        <div className="flex flex-wrap gap-2">
                          {isAdded ? (
                            <Button size="sm" variant="ghost" onClick={() => navigate(`/show/${isAdded}`)}>
                              <Check className="h-4 w-4 text-emerald-400" /> Show file created — open
                            </Button>
                          ) : (
                            v.available.map((d) => (
                              <button
                                key={d}
                                onClick={() => handleAdd(v, d)}
                                className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-sm transition hover:border-cyan-400 hover:bg-cyan-500/10"
                              >
                                <Plus className="h-3.5 w-3.5" /> {fmtDateShort(d)}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {Object.keys(added).length > 0 && (
            <div className="mt-8 flex justify-end">
              <Button variant="accent" onClick={() => navigate('/shows')}>
                View all shows <Check className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Field({ label, value, tone = 'text-white' }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-neutral-500">{label}</div>
      <div className={`font-semibold ${tone}`}>{value}</div>
    </div>
  )
}
