import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, MapPinned, CheckCircle2, AlertTriangle, ArrowRight, CalendarDays, Activity, BookOpen, Pencil } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { generateTourBook } from '../store/pdf'
import { Card, Stat, Badge, Button, ScoreRing, Empty, fmtMoney, fmtNum, fmtDate } from '../components/ui'

function computeHealth(shows) {
  if (shows.length === 0) return { score: 0, strengths: [], warnings: [] }
  const strengths = []
  const warnings = []

  const confirmed = shows.filter((s) => s.status === 'Confirmed').length
  const goodMatches = shows.every((s) => s.venue.cap > 0)
  const profitable = shows.filter((s) => s.forecast.revenue - s.forecast.productionCost - s.venue.hire > 0).length
  const staysBooked = shows.filter((s) => s.chosenStay).length
  const contractsSigned = shows.filter((s) => s.documents.some((d) => d.type === 'Contract')).length
  const guestsDone = shows.filter((s) => s.tasks.find((t) => t.label.includes('guest'))?.done).length

  let score = 50
  score += (confirmed / shows.length) * 20
  score += (profitable / shows.length) * 12
  score += (staysBooked / shows.length) * 8
  score += (contractsSigned / shows.length) * 10

  if (goodMatches) strengths.push('Good venue matches')
  if (profitable === shows.length) strengths.push('Strong audience demand')
  if (staysBooked === shows.length) strengths.push('Hotels booked')
  if (confirmed === shows.length) strengths.push('All shows confirmed')

  if (contractsSigned < shows.length) warnings.push('Contract unsigned')
  if (guestsDone < shows.length) warnings.push('Guest list incomplete')
  if (confirmed < shows.length) warnings.push('Venue awaiting confirmation')
  if (staysBooked < shows.length) warnings.push('Accommodation not booked')

  return { score: Math.round(Math.min(100, score)), strengths, warnings }
}

export default function Dashboard() {
  const { state, loadDemoTour } = useApp()
  const navigate = useNavigate()
  const { shows, tour, artist } = state

  const confirmed = shows.filter((s) => s.status === 'Confirmed').length
  const pending = shows.filter((s) => s.status !== 'Confirmed').length
  const revenue = shows.reduce((s, sh) => s + sh.forecast.revenue, 0)
  const costs = shows.reduce((s, sh) => s + sh.forecast.productionCost + sh.venue.hire, 0)
  const profit = revenue - costs
  const tasksDue = shows.reduce((s, sh) => s + sh.tasks.filter((t) => !t.done).length, 0)
  const unread = 0
  const upcoming = [...shows].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4)
  const health = computeHealth(shows)

  if (shows.length === 0) {
    return (
      <div>
        <Header artist={artist} tour={tour} />
        <Empty icon={MapPinned} title="Your command centre is ready">
          You haven’t added any shows yet. Check where your fans want you, then build your route.
        </Empty>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="accent" onClick={() => navigate('/demand')}><Flame className="h-4 w-4" /> See fan demand</Button>
          <Button variant="ghost" onClick={() => navigate('/plan')}>Plan a tour</Button>
          <Button variant="ghost" onClick={loadDemoTour}>Load sample tour</Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Header artist={artist} tour={tour} />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Shows Confirmed" value={confirmed} sub={`${pending} pending`} accent="text-emerald-300" />
        <Stat label="Expected Revenue" value={fmtMoney(revenue)} />
        <Stat label="Expected Costs" value={fmtMoney(costs)} accent="text-rose-300" />
        <Stat label="Expected Profit" value={fmtMoney(profit)} accent={profit > 0 ? 'text-emerald-300' : 'text-rose-300'} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Tour health */}
        <Card className="p-6 lg:col-span-1">
          <div className="mb-4 flex items-center gap-2 text-sm text-neutral-400">
            <Activity className="h-4 w-4 text-cyan-400" /> Tour Health
          </div>
          <div className="flex items-center gap-5">
            <ScoreRing value={health.score} size={104} label="/100" stroke={9} />
            <div className="flex-1 space-y-1.5">
              {health.strengths.slice(0, 3).map((s) => (
                <div key={s} className="flex items-center gap-2 text-sm text-neutral-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> {s}
                </div>
              ))}
            </div>
          </div>
          {health.warnings.length > 0 && (
            <div className="mt-5 space-y-1.5 border-t border-white/10 pt-4">
              {health.warnings.map((w) => (
                <div key={w} className="flex items-center gap-2 text-sm text-amber-300/90">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> {w}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming shows */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-2 font-semibold">
              <CalendarDays className="h-4 w-4 text-cyan-400" /> Upcoming Shows
            </div>
            <button onClick={() => navigate('/shows')} className="flex items-center gap-1 text-sm text-neutral-400 hover:text-white">
              All shows <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-white/5">
            {upcoming.map((s) => {
              const net = s.forecast.revenue - s.forecast.productionCost - s.venue.hire
              const due = s.tasks.filter((t) => !t.done).length
              return (
                <button key={s.id} onClick={() => navigate(`/show/${s.id}`)} className="flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-white/[0.02]">
                  <div className="flex h-12 w-12 flex-col items-center justify-center rounded-lg bg-white/5">
                    <span className="text-base font-bold leading-none">{new Date(s.date + 'T00:00:00').getDate()}</span>
                    <span className="text-[10px] uppercase text-neutral-500">{new Date(s.date + 'T00:00:00').toLocaleDateString('en-NZ', { month: 'short' })}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-semibold">{s.cityName}</span>
                      <Badge tone={s.status === 'Confirmed' ? 'green' : 'amber'}>{s.status}</Badge>
                    </div>
                    <div className="truncate text-sm text-neutral-500">{s.venue.name}</div>
                  </div>
                  <div className="hidden text-right sm:block">
                    <div className={`font-semibold ${net > 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{fmtMoney(net)}</div>
                    {due > 0 && <div className="text-xs text-amber-300/80">{due} tasks due</div>}
                  </div>
                </button>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Total Shows" value={shows.length} />
        <Stat label="Tasks Due" value={tasksDue} accent={tasksDue > 0 ? 'text-amber-300' : 'text-emerald-300'} />
        <Stat label="Unread Messages" value={unread} />
        <Stat label="Avg Ticket" value={fmtMoney(45)} />
      </div>
    </div>
  )
}

function Header({ artist, tour }) {
  const navigate = useNavigate()
  const { state, setTourName } = useApp()
  const [editing, setEditing] = useState(false)
  const hasShows = state.shows.length > 0

  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="text-sm text-neutral-500">Welcome back, {artist.name}</div>
        {editing ? (
          <input
            autoFocus
            defaultValue={tour.name}
            onBlur={(e) => { setTourName(e.target.value.trim() || 'Untitled Tour'); setEditing(false) }}
            onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }}
            className="mt-1 w-full max-w-md rounded-lg border border-white/20 bg-white/5 px-2 py-1 text-3xl font-black tracking-tight focus:outline-none"
          />
        ) : (
          <button onClick={() => setEditing(true)} className="group mt-1 flex items-center gap-2 text-left">
            <h1 className="text-3xl font-black tracking-tight text-gradient">{tour.name}</h1>
            <Pencil className="h-4 w-4 text-neutral-600 opacity-0 transition group-hover:opacity-100" />
          </button>
        )}
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={() => navigate('/demand')}><Flame className="h-4 w-4" /> Demand</Button>
        {hasShows && (
          <Button variant="ghost" onClick={() => generateTourBook(state)}><BookOpen className="h-4 w-4" /> Tour Book</Button>
        )}
        <Button variant="accent" onClick={() => navigate('/plan')}><MapPinned className="h-4 w-4" /> Plan</Button>
      </div>
    </div>
  )
}
