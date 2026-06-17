import { useNavigate } from 'react-router-dom'
import { CalendarDays, MapPin, ChevronRight, Plus } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Card, Badge, Button, Empty, fmtMoney, fmtDate } from '../components/ui'

const statusTone = { Confirmed: 'green', Pending: 'amber', Cancelled: 'red', Hold: 'blue' }

function showTaskProgress(show) {
  const done = show.tasks.filter((t) => t.done).length
  return { done, total: show.tasks.length }
}

export default function Shows() {
  const { state } = useApp()
  const navigate = useNavigate()
  const { shows } = state

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <CalendarDays className="h-4 w-4 text-cyan-400" /> {state.tour.name}
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-gradient">Shows</h1>
        </div>
        <Button variant="accent" onClick={() => navigate('/plan')}>
          <Plus className="h-4 w-4" /> Add show
        </Button>
      </div>

      {shows.length === 0 ? (
        <Empty icon={CalendarDays} title="No shows yet">
          Head to the planner to find venues and create your first show file.
        </Empty>
      ) : (
        <div className="space-y-3">
          {shows.map((s) => {
            const tp = showTaskProgress(s)
            const net = s.forecast.revenue - s.forecast.productionCost - s.venue.hire
            return (
              <Card key={s.id} hover className="p-5" onClick={() => navigate(`/show/${s.id}`)}>
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-white/5 text-center">
                    <span className="text-lg font-bold leading-none">
                      {new Date(s.date + 'T00:00:00').getDate()}
                    </span>
                    <span className="text-[10px] uppercase text-neutral-500">
                      {new Date(s.date + 'T00:00:00').toLocaleDateString('en-NZ', { month: 'short' })}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-lg font-bold">{s.cityName}</span>
                      <Badge tone={statusTone[s.status]}>{s.status}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-neutral-400">
                      <MapPin className="h-3.5 w-3.5" /> {s.venue.name} · {fmtDate(s.date)}
                    </div>
                  </div>
                  <div className="hidden text-right sm:block">
                    <div className="text-xs uppercase tracking-wider text-neutral-500">Est. profit</div>
                    <div className={`font-semibold ${net > 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{fmtMoney(net)}</div>
                  </div>
                  <div className="hidden text-right md:block">
                    <div className="text-xs uppercase tracking-wider text-neutral-500">Tasks</div>
                    <div className="font-semibold">{tp.done}/{tp.total}</div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-neutral-600" />
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
