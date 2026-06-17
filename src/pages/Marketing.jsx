import { useNavigate } from 'react-router-dom'
import { Megaphone, CheckCircle2, Circle, CalendarClock, AlertTriangle, Rocket, ArrowRight } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Card, Stat, Badge, ProgressBar, Empty, fmtDate } from '../components/ui'

const TODAY = '2026-06-09'

// Flatten every show's marketing plan into one tour-wide action list.
function buildActions(shows) {
  const actions = []
  for (const sh of shows) {
    for (const m of sh.marketing) {
      actions.push({
        key: `${sh.id}:${m.id}`,
        showId: sh.id,
        mId: m.id,
        cityName: sh.cityName,
        venue: sh.venue.name,
        label: m.label,
        when: m.when,
        date: m.date,
        done: m.done,
      })
    }
  }
  return actions
}

export default function Marketing() {
  const { state, toggleMarketing } = useApp()
  const navigate = useNavigate()
  const { shows } = state

  if (shows.length === 0) {
    return (
      <div>
        <PageHead />
        <Empty icon={Megaphone} title="No campaigns yet">
          Add shows to your tour and ROUTE builds a marketing timeline for each one — announce, ticket launch, content, ads and final push.
        </Empty>
        <div className="mt-6 flex justify-center">
          <button onClick={() => navigate('/plan')} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-200">
            Plan a tour <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    )
  }

  const actions = buildActions(shows)
  const total = actions.length
  const done = actions.filter((a) => a.done).length
  const pct = total ? Math.round((done / total) * 100) : 0

  const overdue = actions.filter((a) => !a.done && a.date < TODAY).sort((a, b) => a.date.localeCompare(b.date))
  const upcoming = actions
    .filter((a) => !a.done && a.date >= TODAY)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 8)

  return (
    <div>
      <PageHead />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Campaign Progress" value={`${pct}%`} sub={`${done}/${total} actions`} accent={pct >= 70 ? 'text-emerald-300' : 'text-cyan-300'} />
        <Stat label="Active Campaigns" value={shows.length} sub="one per show" />
        <Stat label="Overdue" value={overdue.length} accent={overdue.length > 0 ? 'text-rose-300' : 'text-emerald-300'} />
        <Stat label="Coming Up" value={upcoming.length} sub="next 8 shown" accent="text-amber-300" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Action queue */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-2 font-semibold">
              <CalendarClock className="h-4 w-4 text-cyan-400" /> Next Up
            </div>
            <span className="text-xs text-neutral-500">{overdue.length + upcoming.length} open actions</span>
          </div>

          {overdue.length === 0 && upcoming.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-emerald-300/80">
              <Rocket className="mx-auto mb-2 h-6 w-6" /> Every marketing action is done. Tour fully promoted.
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {overdue.map((a) => (
                <ActionRow key={a.key} a={a} overdue onToggle={() => toggleMarketing(a.showId, a.mId)} onOpen={() => navigate(`/show/${a.showId}`)} />
              ))}
              {upcoming.map((a) => (
                <ActionRow key={a.key} a={a} onToggle={() => toggleMarketing(a.showId, a.mId)} onOpen={() => navigate(`/show/${a.showId}`)} />
              ))}
            </div>
          )}
        </Card>

        {/* Per-show campaign progress */}
        <Card className="p-5 lg:col-span-1">
          <div className="mb-4 flex items-center gap-2 text-sm text-neutral-400">
            <Megaphone className="h-4 w-4 text-cyan-400" /> Campaigns by show
          </div>
          <div className="space-y-4">
            {shows.map((sh) => {
              const d = sh.marketing.filter((m) => m.done).length
              const t = sh.marketing.length
              const p = t ? Math.round((d / t) * 100) : 0
              return (
                <button key={sh.id} onClick={() => navigate(`/show/${sh.id}`)} className="block w-full text-left">
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="truncate font-medium">{sh.cityName}</span>
                    <span className="text-neutral-500">{d}/{t}</span>
                  </div>
                  <ProgressBar value={p} tone={p === 100 ? 'green' : 'accent'} />
                </button>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}

function ActionRow({ a, overdue, onToggle, onOpen }) {
  return (
    <div className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.02]">
      <button onClick={onToggle} className="shrink-0 text-neutral-500 hover:text-emerald-400">
        {a.done ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <Circle className="h-5 w-5" />}
      </button>
      <button onClick={onOpen} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold">{a.label}</span>
          {overdue && <Badge tone="red"><AlertTriangle className="h-3 w-3" /> Overdue</Badge>}
        </div>
        <div className="truncate text-sm text-neutral-500">{a.cityName} · {a.venue}</div>
      </button>
      <div className="shrink-0 text-right">
        <div className={`text-sm font-medium ${overdue ? 'text-rose-300' : 'text-neutral-300'}`}>{fmtDate(a.date)}</div>
        <div className="text-xs text-neutral-600">{a.when}</div>
      </div>
    </div>
  )
}

function PageHead() {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 text-sm text-neutral-500">
        <Megaphone className="h-4 w-4 text-cyan-400" /> Marketing Hub
      </div>
      <h1 className="mt-1 text-3xl font-black tracking-tight text-gradient">Promote every show</h1>
      <p className="mt-1 text-neutral-400">One timeline across your whole tour — announce, launch, push, sell out.</p>
    </div>
  )
}
