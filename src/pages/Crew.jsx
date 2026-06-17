import { useState } from 'react'
import { Users, Plus, Trash2, MapPin, Clock, Hotel, Phone, ListChecks, UserCog } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { CREW_ROLES } from '../store/data'
import { Card, Badge, Button, Empty, fmtDate } from '../components/ui'

const roleTone = {
  'Tour Manager': 'violet',
  'Sound Engineer': 'blue',
  Lighting: 'amber',
  'Merch Manager': 'green',
  Driver: 'neutral',
}

// What each role needs to see on the day sheet.
const roleFocus = {
  'Tour Manager': ['schedule', 'hotel', 'contact', 'tasks'],
  'Sound Engineer': ['schedule', 'contact'],
  Lighting: ['schedule', 'contact'],
  'Merch Manager': ['schedule', 'tasks'],
  Driver: ['schedule', 'hotel'],
}

export default function Crew() {
  const { state, addCrew, removeCrew } = useApp()
  const { crew, shows } = state
  const [name, setName] = useState('')
  const [role, setRole] = useState(CREW_ROLES[0])
  const [phone, setPhone] = useState('')
  const [viewRole, setViewRole] = useState('Tour Manager')

  const add = () => {
    if (!name.trim()) return
    addCrew({ name: name.trim(), role, phone: phone.trim() })
    setName('')
    setPhone('')
  }

  // Next upcoming show as "today's" day sheet.
  const nextShow = [...shows].sort((a, b) => a.date.localeCompare(b.date))[0]
  const focus = roleFocus[viewRole]

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Users className="h-4 w-4 text-cyan-400" /> Crew Portal
        </div>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-gradient">Your crew</h1>
        <p className="mt-1 text-neutral-400">Add crew and preview the day sheet each role sees.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <Card className="p-4">
            <div className="flex flex-col gap-2">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Crew member name"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm placeholder:text-neutral-600 focus:border-white/30 focus:outline-none" />
              <div className="flex gap-2">
                <select value={role} onChange={(e) => setRole(e.target.value)}
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm focus:outline-none">
                  {CREW_ROLES.map((r) => <option key={r} className="bg-neutral-900">{r}</option>)}
                </select>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone"
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm placeholder:text-neutral-600 focus:border-white/30 focus:outline-none" />
              </div>
              <Button onClick={add}><Plus className="h-4 w-4" /> Add crew</Button>
            </div>
          </Card>

          <div className="mt-4 space-y-2">
            {crew.length === 0 ? (
              <Empty icon={UserCog} title="No crew yet">Add your tour manager, engineers, and driver.</Empty>
            ) : (
              crew.map((c) => (
                <Card key={c.id} className="flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 font-semibold">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">{c.name}</div>
                    {c.phone && <div className="text-xs text-neutral-500">{c.phone}</div>}
                  </div>
                  <Badge tone={roleTone[c.role]}>{c.role}</Badge>
                  <button onClick={() => removeCrew(c.id)} className="text-neutral-600 hover:text-rose-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Role day sheet preview */}
        <div>
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2 text-sm text-neutral-400">
              <UserCog className="h-4 w-4 text-cyan-400" /> Crew Dashboard — role view
            </div>
            <div className="mb-5 flex flex-wrap gap-2">
              {CREW_ROLES.map((r) => (
                <button key={r} onClick={() => setViewRole(r)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${
                    viewRole === r ? 'border-white bg-white text-black' : 'border-white/10 text-neutral-300 hover:border-white/30'
                  }`}>
                  {r}
                </button>
              ))}
            </div>

            {!nextShow ? (
              <p className="text-sm text-neutral-500">No shows scheduled. Add a show to populate the day sheet.</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-1 text-xs uppercase tracking-wider text-neutral-500">
                    <MapPin className="h-3 w-3" /> Today’s venue
                  </div>
                  <div className="mt-1 text-lg font-bold">{nextShow.cityName} — {nextShow.venue.name}</div>
                  <div className="text-sm text-neutral-500">{fmtDate(nextShow.date)}</div>
                </div>

                {focus.includes('schedule') && (
                  <div>
                    <div className="mb-2 flex items-center gap-1 text-xs uppercase tracking-wider text-neutral-500"><Clock className="h-3 w-3" /> Schedule</div>
                    <div className="grid grid-cols-2 gap-1.5 text-sm">
                      {nextShow.schedule.map((it) => (
                        <div key={it.id} className="flex justify-between rounded-lg bg-white/5 px-3 py-1.5">
                          <span className="text-neutral-400">{it.label}</span><span className="font-medium">{it.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {focus.includes('hotel') && (
                  <div>
                    <div className="mb-1 flex items-center gap-1 text-xs uppercase tracking-wider text-neutral-500"><Hotel className="h-3 w-3" /> Hotel</div>
                    {nextShow.chosenStay ? (
                      <div className="text-sm">{nextShow.accommodation.find((a) => a.tag === nextShow.chosenStay)?.name} · {nextShow.accommodation.find((a) => a.tag === nextShow.chosenStay)?.distance} from venue</div>
                    ) : <div className="text-sm text-amber-300/80">Not booked yet</div>}
                  </div>
                )}

                {focus.includes('contact') && (
                  <div>
                    <div className="mb-1 flex items-center gap-1 text-xs uppercase tracking-wider text-neutral-500"><Phone className="h-3 w-3" /> Venue contact</div>
                    <div className="text-sm">{nextShow.venue.manager} · {nextShow.venue.phone}</div>
                  </div>
                )}

                {focus.includes('tasks') && (
                  <div>
                    <div className="mb-1 flex items-center gap-1 text-xs uppercase tracking-wider text-neutral-500"><ListChecks className="h-3 w-3" /> Tasks</div>
                    <div className="space-y-1 text-sm">
                      {nextShow.tasks.filter((t) => !t.done).slice(0, 4).map((t) => (
                        <div key={t.id} className="text-neutral-300">• {t.label}</div>
                      ))}
                      {nextShow.tasks.every((t) => t.done) && <div className="text-emerald-300/80">All tasks done</div>}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
