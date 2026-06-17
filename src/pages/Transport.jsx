import { useMemo, useState } from 'react'
import {
  Plane, Truck, Plus, Trash2, Pencil, Check, X, Sparkles, Star, Users, Briefcase,
  Fuel, Gauge, ShieldCheck, MapPin, Heart, CalendarDays, Clock, Paperclip,
  Cog, Scale, Wallet, BadgeCheck, GitCompareArrows, BedDouble, Navigation,
  PlaneTakeoff, PlaneLanding, Building2, ArrowRight, Phone,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import {
  AIRPORTS, AIRPORT_BY_CODE, AIRLINES, CURRENCIES, CURRENCY_SYMBOL, CITIES, CITY_BY_ID,
  LOCAL_TRANSPORT, recommendVans,
} from '../store/data'
import { Card, Badge, Button, Empty, ScoreRing, fmtNum } from '../components/ui'

const money = (n, ccy = 'NZD') =>
  `${CURRENCY_SYMBOL[ccy] || '$'}${fmtNum(n)}${ccy && ccy !== 'NZD' ? ` ${ccy}` : ''}`

const fmtTime = (iso) => (iso ? new Date(iso).toLocaleTimeString('en-NZ', { hour: '2-digit', minute: '2-digit' }) : '—')

const fmtDayHeading = (ymd) =>
  new Date(ymd + 'T00:00:00').toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })

const durationLabel = (a, b) => {
  if (!a || !b) return null
  const mins = Math.round((new Date(b) - new Date(a)) / 60000)
  if (mins <= 0 || mins > 60 * 48) return null
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export default function Transport() {
  const [tab, setTab] = useState('flights')

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Navigation className="h-4 w-4 text-cyan-400" /> Travel & Logistics
        </div>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-gradient">Move the whole tour</h1>
        <p className="mt-1 text-neutral-400">
          The backbone of your itinerary — every flight and every van, costed and in one place.
        </p>
      </div>

      <div className="mb-6 inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
        {[
          { id: 'flights', label: 'Flights', icon: Plane },
          { id: 'ground', label: 'Ground Transport', icon: Truck },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === t.id ? 'bg-white/10 text-white shadow-glow-sm' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'flights' ? <FlightsTab /> : <GroundTab />}
    </div>
  )
}

/* ============================== FLIGHTS ============================== */

const blankFlight = {
  airline: 'Air New Zealand', flightNumber: '', from: 'AKL', to: 'WLG',
  departAt: '', arriveAt: '', departTerminal: '', arriveTerminal: '',
  bookingRef: '', passengers: '', baggage: '1 x 23kg', carryOn: '1 x 7kg',
  seats: '', checkIn: 'Online check-in opens 24h prior', cost: '', currency: 'NZD',
  notes: '', confirmed: false, docName: '',
}

function FlightsTab() {
  const { state, addFlight, updateFlight, removeFlight } = useApp()
  const { flights, shows } = state
  const [adding, setAdding] = useState(false)
  const [editId, setEditId] = useState(null)

  const totalsByCcy = useMemo(() => {
    const map = {}
    flights.forEach((f) => {
      const c = f.currency || 'NZD'
      map[c] = (map[c] || 0) + (Number(f.cost) || 0)
    })
    return map
  }, [flights])

  // Group flights into travel days for a clean timeline.
  const days = useMemo(() => {
    const groups = {}
    flights.forEach((f) => {
      const key = f.departAt ? f.departAt.slice(0, 10) : 'unscheduled'
      ;(groups[key] = groups[key] || []).push(f)
    })
    return Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, list]) => [day, list.sort((a, b) => (a.departAt || '').localeCompare(b.departAt || ''))])
  }, [flights])

  const confirmedCount = flights.filter((f) => f.confirmed).length

  return (
    <div>
      {flights.length > 0 && (
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MiniStat label="Flights" value={flights.length} icon={Plane} />
          <MiniStat label="Confirmed" value={`${confirmedCount}/${flights.length}`} icon={BadgeCheck}
            accent={confirmedCount === flights.length ? 'text-emerald-300' : 'text-amber-300'} />
          <MiniStat label="Air spend" value={Object.entries(totalsByCcy).map(([c, v]) => money(v, c)).join(' · ') || '—'} icon={Wallet} />
          <MiniStat label="Travel days" value={days.filter(([d]) => d !== 'unscheduled').length || '—'} icon={CalendarDays} />
        </div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-300">
          <CalendarDays className="h-4 w-4 text-cyan-400" /> Travel schedule
        </div>
        {!adding && (
          <Button onClick={() => { setAdding(true); setEditId(null) }}><Plus className="h-4 w-4" /> Add flight</Button>
        )}
      </div>

      {adding && (
        <FlightForm
          initial={blankFlight}
          onCancel={() => setAdding(false)}
          onSave={(f) => { addFlight(f); setAdding(false) }}
        />
      )}

      {flights.length === 0 && !adding ? (
        <Empty icon={Plane} title="No flights logged yet">
          Add your tour flights to anchor arrival cities, travel times and connections across the itinerary.
        </Empty>
      ) : (
        <div className="space-y-6">
          {days.map(([day, list]) => (
            <div key={day}>
              <div className="mb-3 flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-neutral-200">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-violet-500/30 to-cyan-400/30 text-[11px]">
                    {day === 'unscheduled' ? '?' : new Date(day + 'T00:00:00').getDate()}
                  </span>
                  {day === 'unscheduled' ? 'Unscheduled' : fmtDayHeading(day)}
                </div>
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-xs text-neutral-500">{list.length} flight{list.length === 1 ? '' : 's'}</span>
              </div>
              <div className="space-y-3">
                {list.map((f) =>
                  editId === f.id ? (
                    <FlightForm
                      key={f.id}
                      initial={f}
                      onCancel={() => setEditId(null)}
                      onSave={(upd) => { updateFlight(f.id, upd); setEditId(null) }}
                    />
                  ) : (
                    <FlightCard
                      key={f.id}
                      flight={f}
                      shows={shows}
                      onEdit={() => { setEditId(f.id); setAdding(false) }}
                      onToggle={() => updateFlight(f.id, { confirmed: !f.confirmed })}
                      onRemove={() => removeFlight(f.id)}
                    />
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function FlightCard({ flight: f, shows, onEdit, onToggle, onRemove }) {
  const fromA = AIRPORT_BY_CODE[f.from]
  const toA = AIRPORT_BY_CODE[f.to]
  const dur = durationLabel(f.departAt, f.arriveAt)
  // Connect to a show: arrival airport's city has a show within 3 days of arrival.
  const linkedShow = useMemo(() => {
    if (!toA?.cityId || !f.arriveAt) return null
    const arrive = new Date(f.arriveAt)
    return shows.find((s) => {
      if (s.cityId !== toA.cityId) return false
      const showDate = new Date(s.date + 'T00:00:00')
      return Math.abs(showDate - arrive) / 86400000 <= 3
    })
  }, [toA, f.arriveAt, shows])
  const stay = linkedShow?.accommodation?.find((a) => a.tag === linkedShow.chosenStay)

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/30 to-cyan-400/30">
            <Plane className="h-4 w-4 text-cyan-300" />
          </span>
          <div>
            <div className="flex items-center gap-2 font-semibold">
              {f.airline} <span className="text-neutral-500">{f.flightNumber}</span>
            </div>
            <div className="text-xs text-neutral-500">{f.bookingRef ? `Ref ${f.bookingRef}` : 'No booking ref'}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onToggle}>
            <Badge tone={f.confirmed ? 'green' : 'amber'}>
              {f.confirmed ? <><Check className="h-3 w-3" /> Confirmed</> : 'Unconfirmed'}
            </Badge>
          </button>
          <button onClick={onEdit} className="text-neutral-500 hover:text-white"><Pencil className="h-4 w-4" /></button>
          <button onClick={onRemove} className="text-neutral-600 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>

      {/* Route ribbon */}
      <div className="mt-4 flex items-center gap-4">
        <div className="text-center">
          <div className="flex items-center gap-1 text-[11px] text-neutral-500"><PlaneTakeoff className="h-3 w-3" /> {fmtTime(f.departAt)}</div>
          <div className="text-xl font-black tracking-tight">{f.from}</div>
          <div className="text-[11px] text-neutral-500">{fromA?.city || ''}{f.departTerminal ? ` · T${f.departTerminal}` : ''}</div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-gradient-to-r from-violet-500/40 to-cyan-400/40" />
            <Plane className="h-3.5 w-3.5 text-cyan-300" />
            <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/40 to-fuchsia-500/40" />
          </div>
          {dur && <div className="mt-1 text-center text-[11px] text-neutral-500">{dur}</div>}
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-500"><PlaneLanding className="h-3 w-3" /> {fmtTime(f.arriveAt)}</div>
          <div className="text-xl font-black tracking-tight">{f.to}</div>
          <div className="text-[11px] text-neutral-500">{toA?.city || ''}{f.arriveTerminal ? ` · T${f.arriveTerminal}` : ''}</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Field label="Seats" value={f.seats || '—'} />
        <Field label="Checked" value={f.baggage || '—'} icon={Briefcase} />
        <Field label="Carry-on" value={f.carryOn || '—'} icon={Paperclip} />
        <Field label="Cost" value={f.cost ? money(Number(f.cost), f.currency) : '—'} icon={Wallet} />
      </div>

      {(f.checkIn || f.passengers) && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-400">
          {f.checkIn && <span><BadgeCheck className="mr-1 inline h-3 w-3" />{f.checkIn}</span>}
          {f.passengers && <span><Users className="mr-1 inline h-3 w-3" />{f.passengers}</span>}
        </div>
      )}

      {f.notes && <div className="mt-3 rounded-lg bg-white/[0.03] px-3 py-2 text-xs text-neutral-400">{f.notes}</div>}

      {/* Integration row: docs, show + accommodation */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {f.docName && <Badge tone="blue"><Paperclip className="h-3 w-3" /> {f.docName}</Badge>}
        {linkedShow && (
          <Badge tone="violet"><MapPin className="h-3 w-3" /> {linkedShow.cityName} show {new Date(linkedShow.date + 'T00:00:00').toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' })}</Badge>
        )}
        {stay && (
          <Badge tone="neutral"><BedDouble className="h-3 w-3" /> {stay.name}</Badge>
        )}
        {toA?.cityId && !linkedShow && (
          <span className="text-xs text-neutral-600">Arrives {toA.city}</span>
        )}
      </div>
    </Card>
  )
}

function Field({ label, value, icon: Icon }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-neutral-500">{label}</div>
      <div className="flex items-center gap-1 font-medium text-neutral-200">
        {Icon && <Icon className="h-3 w-3 text-neutral-500" />}{value}
      </div>
    </div>
  )
}

function FlightForm({ initial, onCancel, onSave }) {
  const [f, setF] = useState(initial)
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const valid = f.from && f.to && f.departAt

  const inputCls = 'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:border-white/30 focus:outline-none'

  return (
    <Card className="mb-3 p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <L label="Airline">
          <select value={f.airline} onChange={(e) => set('airline', e.target.value)} className={inputCls}>
            {AIRLINES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </L>
        <L label="Flight number">
          <input value={f.flightNumber} onChange={(e) => set('flightNumber', e.target.value)} placeholder="NZ247" className={inputCls} />
        </L>
        <L label="From">
          <select value={f.from} onChange={(e) => set('from', e.target.value)} className={inputCls}>
            {AIRPORTS.map((a) => <option key={a.code} value={a.code}>{a.code} — {a.city}</option>)}
          </select>
        </L>
        <L label="To">
          <select value={f.to} onChange={(e) => set('to', e.target.value)} className={inputCls}>
            {AIRPORTS.map((a) => <option key={a.code} value={a.code}>{a.code} — {a.city}</option>)}
          </select>
        </L>
        <L label="Departure date & time">
          <input type="datetime-local" value={f.departAt} onChange={(e) => set('departAt', e.target.value)} className={inputCls} />
        </L>
        <L label="Arrival date & time">
          <input type="datetime-local" value={f.arriveAt} onChange={(e) => set('arriveAt', e.target.value)} className={inputCls} />
        </L>
        <L label="Departure terminal">
          <input value={f.departTerminal} onChange={(e) => set('departTerminal', e.target.value)} placeholder="Domestic / 1" className={inputCls} />
        </L>
        <L label="Arrival terminal">
          <input value={f.arriveTerminal} onChange={(e) => set('arriveTerminal', e.target.value)} placeholder="Domestic / 2" className={inputCls} />
        </L>
        <L label="Booking reference">
          <input value={f.bookingRef} onChange={(e) => set('bookingRef', e.target.value)} placeholder="ABC123" className={inputCls} />
        </L>
        <L label="Seat allocations">
          <input value={f.seats} onChange={(e) => set('seats', e.target.value)} placeholder="14A, 14B, 14C" className={inputCls} />
        </L>
        <L label="Check-in / bag drop" full>
          <input value={f.checkIn} onChange={(e) => set('checkIn', e.target.value)} placeholder="Online check-in 24h prior · bag drop closes 45 min before" className={inputCls} />
        </L>
        <L label="Passenger names" full>
          <input value={f.passengers} onChange={(e) => set('passengers', e.target.value)} placeholder="Aurora Lane, Sam Pryor, Mia Toko" className={inputCls} />
        </L>
        <L label="Checked baggage">
          <input value={f.baggage} onChange={(e) => set('baggage', e.target.value)} placeholder="2 x 23kg" className={inputCls} />
        </L>
        <L label="Carry-on">
          <input value={f.carryOn} onChange={(e) => set('carryOn', e.target.value)} placeholder="1 x 7kg" className={inputCls} />
        </L>
        <L label="Cost">
          <input type="number" value={f.cost} onChange={(e) => set('cost', e.target.value)} placeholder="0" className={inputCls} />
        </L>
        <L label="Currency">
          <select value={f.currency} onChange={(e) => set('currency', e.target.value)} className={inputCls}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </L>
        <L label="Notes" full>
          <input value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Lounge access, equipment as oversized baggage…" className={inputCls} />
        </L>
        <L label="Ticket / confirmation (PDF)" full>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-3 py-2 text-sm text-neutral-400 hover:border-white/30">
            <Paperclip className="h-4 w-4" />
            {f.docName || 'Attach ticket / confirmation'}
            <input type="file" className="hidden" onChange={(e) => set('docName', e.target.files?.[0]?.name || '')} />
          </label>
        </L>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-neutral-400">
          <input type="checkbox" checked={f.confirmed} onChange={(e) => set('confirmed', e.target.checked)} className="h-4 w-4 rounded" />
          Booking confirmed
        </label>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onCancel}><X className="h-4 w-4" /> Cancel</Button>
          <Button variant="accent" disabled={!valid} onClick={() => onSave({ ...f, cost: f.cost === '' ? '' : Number(f.cost) })}>
            <Check className="h-4 w-4" /> Save flight
          </Button>
        </div>
      </div>
    </Card>
  )
}

function L({ label, children, full }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="mb-1 block text-[11px] uppercase tracking-wider text-neutral-500">{label}</label>
      {children}
    </div>
  )
}

function MiniStat({ label, value, icon: Icon, accent }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-neutral-500">
        {Icon && <Icon className="h-3.5 w-3.5" />} {label}
      </div>
      <div className={`mt-1.5 text-lg font-bold ${accent || 'text-white'}`}>{value}</div>
    </Card>
  )
}

/* ============================== GROUND TRANSPORT ============================== */

const daysBetween = (a, b) => {
  if (!a || !b) return 1
  const d = Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000)
  return Math.max(1, d)
}

function GroundTab() {
  const { state, addTransport, removeTransport, setTransportStatus } = useApp()
  const { transport, shows } = state

  const tourCity = shows[0]?.cityId || CITIES[0].id
  const firstDate = shows[0]?.date || '2026-11-06'
  const [search, setSearch] = useState({
    pickupCityId: tourCity,
    dropoffCityId: tourCity,
    pickupDate: firstDate,
    dropoffDate: shows[shows.length - 1]?.date || firstDate,
    passengers: Math.max(4, state.crew.length || 4),
    under25: false,
    airportPickup: false,
    equipmentHeavy: true,
    additionalDrivers: 1,
    longDistance: shows.length > 3,
  })
  const [compare, setCompare] = useState([])

  const setS = (k, v) => setSearch((p) => ({ ...p, [k]: v }))
  const days = daysBetween(search.pickupDate, search.dropoffDate)
  const oneWay = search.pickupCityId !== search.dropoffCityId
  const results = useMemo(
    () => recommendVans({ days, passengers: search.passengers, under25: search.under25, airportPickup: search.airportPickup, equipmentHeavy: search.equipmentHeavy, additionalDrivers: search.additionalDrivers, oneWay, longDistance: search.longDistance }),
    [days, search.passengers, search.under25, search.airportPickup, search.equipmentHeavy, search.additionalDrivers, oneWay, search.longDistance],
  )
  const pickupCity = CITY_BY_ID[search.pickupCityId]
  const dropoffCity = CITY_BY_ID[search.dropoffCityId]
  const local = LOCAL_TRANSPORT[search.dropoffCityId]

  const toggleCompare = (id) =>
    setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]))

  const compareVans = results.filter((v) => compare.includes(v.id))
  const savedIds = new Set(transport.map((t) => t.vanId))

  const save = (van, status) =>
    addTransport({
      vanId: van.id, name: van.name, supplier: van.supplier,
      pickupCityId: search.pickupCityId, pickupCity: pickupCity?.city,
      dropoffCityId: search.dropoffCityId, dropoffCity: dropoffCity?.city,
      pickupDate: search.pickupDate, dropoffDate: search.dropoffDate, oneWay,
      days: van.days, passengers: search.passengers,
      total: van.cost.totalCost, currency: 'NZD', suitability: van.suitability, tag: van.tag || null,
      seats: van.seats,
    }, status)

  const inputCls = 'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none'

  return (
    <div>
      {/* Search panel */}
      <Card className="mb-6 p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-300">
          <Sparkles className="h-4 w-4 text-cyan-400" /> Find van hire for your run
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <L label="Pick-up location">
            <select value={search.pickupCityId} onChange={(e) => setS('pickupCityId', e.target.value)} className={inputCls}>
              {CITIES.map((c) => <option key={c.id} value={c.id}>{c.city}</option>)}
            </select>
          </L>
          <L label="Drop-off location">
            <select value={search.dropoffCityId} onChange={(e) => setS('dropoffCityId', e.target.value)} className={inputCls}>
              {CITIES.map((c) => <option key={c.id} value={c.id}>{c.city}</option>)}
            </select>
          </L>
          <L label="Pick-up date">
            <input type="date" value={search.pickupDate} onChange={(e) => setS('pickupDate', e.target.value)} className={inputCls} />
          </L>
          <L label="Drop-off date">
            <input type="date" value={search.dropoffDate} onChange={(e) => setS('dropoffDate', e.target.value)} className={inputCls} />
          </L>
          <L label="Passengers">
            <input type="number" min={1} value={search.passengers}
              onChange={(e) => setS('passengers', Math.max(1, Number(e.target.value) || 1))} className={inputCls} />
          </L>
          <L label="Additional drivers">
            <input type="number" min={0} value={search.additionalDrivers}
              onChange={(e) => setS('additionalDrivers', Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
          </L>
          <div className="sm:col-span-2 flex items-end">
            <div className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-sm">
              <span className="text-neutral-400">{days} day{days === 1 ? '' : 's'} hire</span>
              {oneWay && <Badge tone="violet"><ArrowRight className="h-3 w-3" /> One-way to {dropoffCity?.city}</Badge>}
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Toggle on={search.under25} onClick={() => setS('under25', !search.under25)} label="Driver under 25" />
          <Toggle on={search.airportPickup} onClick={() => setS('airportPickup', !search.airportPickup)} label="Airport pickup" />
          <Toggle on={search.equipmentHeavy} onClick={() => setS('equipmentHeavy', !search.equipmentHeavy)} label="Band gear / instruments" />
          <Toggle on={search.longDistance} onClick={() => setS('longDistance', !search.longDistance)} label="Long distance" />
        </div>
      </Card>

      {/* Compare bar */}
      {compareVans.length >= 2 && <CompareTable vans={compareVans} onClear={() => setCompare([])} />}

      {/* Results */}
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm font-semibold text-neutral-300">
          {results.filter((v) => v.available).length} options · {days} days from {pickupCity?.city}
        </div>
        {compare.length > 0 && <span className="text-xs text-neutral-500">{compare.length}/3 to compare</span>}
      </div>

      <div className="space-y-3">
        {results.map((v) => (
          <VanCard
            key={v.id}
            van={v}
            currency="NZD"
            inCompare={compare.includes(v.id)}
            onCompare={() => toggleCompare(v.id)}
            saved={savedIds.has(v.id)}
            onSave={() => save(v, 'saved')}
            onAdd={() => save(v, 'booked')}
          />
        ))}
      </div>

      {/* Local logistics at destination */}
      {local && <LocalLogistics city={dropoffCity} local={local} />}

      {/* My transport */}
      <div className="mt-10 mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-300">
        <Truck className="h-4 w-4 text-cyan-400" /> My transport
      </div>
      {transport.length === 0 ? (
        <Empty icon={Heart} title="Nothing saved yet">
          Save options to compare later, or add one straight to your itinerary and budget.
        </Empty>
      ) : (
        <div className="space-y-2">
          {transport.map((t) => (
            <Card key={t.id} className="flex flex-wrap items-center gap-3 p-4">
              <Truck className="h-5 w-5 text-neutral-500" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 font-semibold">
                  {t.name}
                  <Badge tone={t.status === 'booked' ? 'green' : 'violet'}>{t.status === 'booked' ? 'In itinerary' : 'Saved'}</Badge>
                  {t.tag && <Badge tone="blue">{t.tag}</Badge>}
                  {t.oneWay && <Badge tone="neutral">One-way</Badge>}
                </div>
                <div className="text-xs text-neutral-500">
                  {t.supplier} · {t.pickupCity || t.cityName}{t.oneWay && t.dropoffCity ? ` → ${t.dropoffCity}` : ''} · {t.days} days · {t.seats} seats · {money(t.total, t.currency)}
                </div>
              </div>
              {t.status === 'saved' ? (
                <Button size="sm" variant="ghost" onClick={() => setTransportStatus(t.id, 'booked')}>
                  <Plus className="h-4 w-4" /> Add to itinerary
                </Button>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => setTransportStatus(t.id, 'saved')}>
                  Move to saved
                </Button>
              )}
              <button onClick={() => removeTransport(t.id)} className="text-neutral-600 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>
            </Card>
          ))}
          <TransportBudget transport={transport} />
        </div>
      )}
    </div>
  )
}

function LocalLogistics({ city, local }) {
  const rows = [
    { icon: PlaneLanding, label: 'Airport transfer', value: local.airportTransfer },
    { icon: Navigation, label: 'Rideshare', value: local.rideshare },
    { icon: Phone, label: 'Taxi', value: local.taxi },
    { icon: Building2, label: 'Parking & load-in', value: local.parking },
    { icon: Truck, label: 'Public transport', value: local.publicTransport },
  ]
  return (
    <Card className="mt-6 p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-300">
        <MapPin className="h-4 w-4 text-cyan-400" /> Local transport in {city?.city}
      </div>
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-2.5">
            <r.icon className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-neutral-500">{r.label}</div>
              <div className="text-sm text-neutral-200">{r.value}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-lg border border-cyan-400/20 bg-cyan-400/[0.06] px-3 py-2 text-sm text-cyan-100/90">
        <Sparkles className="mr-1.5 inline h-3.5 w-3.5" /> {local.tip}
      </div>
    </Card>
  )
}

function Toggle({ on, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm transition ${
        on ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200' : 'border-white/10 text-neutral-400 hover:border-white/30'
      }`}
    >
      {on && <Check className="mr-1 inline h-3 w-3" />}{label}
    </button>
  )
}

function VanCard({ van: v, currency, inCompare, onCompare, saved, onSave, onAdd }) {
  const [open, setOpen] = useState(false)
  const c = v.cost
  return (
    <Card className={`p-5 ${!v.available ? 'opacity-60' : ''}`}>
      <div className="flex flex-wrap items-start gap-4">
        <ScoreRing value={v.suitability} size={72} label="/100" stroke={6} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold">{v.name}</span>
            {v.tag && <Badge tone="violet"><Star className="h-3 w-3" /> {v.tag}</Badge>}
            {!v.available && <Badge tone="red">Not available</Badge>}
          </div>
          <div className="text-sm text-neutral-500">
            {v.supplier} · <Star className="inline h-3 w-3 fill-amber-400 text-amber-400" /> {v.supplierRating} ({fmtNum(v.reviews)} reviews)
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
            <Spec icon={Users} label="Seats" value={v.seats} />
            <Spec icon={Briefcase} label="Luggage" value={`${v.luggageBags} bags`} />
            <Spec icon={Cog} label="Transmission" value={v.transmission} />
            <Spec icon={Fuel} label="Fuel" value={v.fuelType} />
            <Spec icon={Scale} label="Cargo" value={`${v.cargo} · ${v.cargoM3}m³`} />
            <Spec icon={Gauge} label="Mileage" value={v.mileage} />
            <Spec icon={Fuel} label="Est. fuel" value={money(c.fuelCost, currency)} />
            <Spec icon={Wallet} label="Per day" value={money(v.perDay, currency)} />
          </div>
        </div>

        <div className="text-right">
          <div className="text-2xl font-black tracking-tight">{money(c.totalCost, currency)}</div>
          <div className="text-xs text-neutral-500">total · {v.days} days</div>
        </div>
      </div>

      {open && (
        <div className="mt-4 grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              <Wallet className="h-3.5 w-3.5" /> Cost breakdown
            </div>
            <Line label={`Rental (${v.days} days @ ${money(v.perDay, currency)})`} value={money(c.rentalCost, currency)} />
            <Line label={`Fuel (~${fmtNum(v.totalKm)} km, ${fmtNum(c.fuelLitres)}L)`} value={money(c.fuelCost, currency)} />
            {c.under25Cost > 0 && <Line label="Under-25 surcharge" value={money(c.under25Cost, currency)} />}
            {c.additionalDriverCost > 0 && <Line label="Additional driver(s)" value={money(c.additionalDriverCost, currency)} />}
            {c.airportFee > 0 && <Line label="Airport pickup" value={money(c.airportFee, currency)} />}
            {c.oneWayCost > 0 && <Line label="One-way fee" value={money(c.oneWayCost, currency)} />}
            <div className="mt-2 flex justify-between border-t border-white/10 pt-2 font-semibold">
              <span>Total</span><span>{money(c.totalCost, currency)}</span>
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              <ShieldCheck className="h-3.5 w-3.5" /> Insurance, driver & policy
            </div>
            <Line label="Standard insurance" value={v.insurance.standardIncluded ? 'Included' : 'Not included'} />
            <Line label="Insurance excess" value={money(v.insurance.excess, currency)} />
            <Line label="Reduce excess to" value={`${money(v.insurance.reducedExcessOption, currency)} (+${money(v.insurance.additionalInsurancePerDay, currency)}/day)`} />
            <Line label="Min driver age" value={`${v.minDriverAge}+`} />
            <Line label="Licence required" value={v.licence} />
            <Line label="Under-25 policy" value={v.allowsUnder25 ? `Allowed (+${money(v.under25SurchargePerDay, currency)}/day)` : 'Not allowed'} />
            <Line label="Additional driver" value={`${money(v.insurance.additionalDriverPerDay, currency)}/day`} />
            <Line label="Deposit" value={money(v.deposit, currency)} />
            <Line label="Fuel policy" value={v.fuelPolicy} />
            <Line label="Cancellation" value={v.cancellation} />
            <Line label="One-way" value={v.oneWayAvailable ? `Available (+${money(v.oneWayFee, currency)})` : 'Not available'} />
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="ghost" onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide details' : 'View details'}
        </Button>
        <button
          onClick={onCompare}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-semibold transition ${
            inCompare ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200' : 'border-white/10 text-neutral-300 hover:border-white/25'
          }`}
        >
          <GitCompareArrows className="h-4 w-4" /> {inCompare ? 'Comparing' : 'Compare'}
        </button>
        <div className="flex-1" />
        <Button size="sm" variant="ghost" onClick={onSave} disabled={!v.available}>
          <Heart className={`h-4 w-4 ${saved ? 'fill-fuchsia-400 text-fuchsia-400' : ''}`} /> Save
        </Button>
        <Button size="sm" variant="accent" onClick={onAdd} disabled={!v.available}>
          <Plus className="h-4 w-4" /> Add to itinerary
        </Button>
      </div>
    </Card>
  )
}

function Spec({ icon: Icon, label, value }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-neutral-500">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="font-medium text-neutral-200">{value}</div>
    </div>
  )
}

function Line({ label, value }) {
  return (
    <div className="flex justify-between py-0.5 text-sm">
      <span className="text-neutral-400">{label}</span>
      <span className="font-medium text-neutral-200">{value}</span>
    </div>
  )
}

function CompareTable({ vans, onClear }) {
  const rows = [
    ['Suitability', (v) => `${v.suitability}/100`],
    ['Total cost', (v) => money(v.cost.totalCost)],
    ['Per day', (v) => money(v.perDay)],
    ['Est. fuel', (v) => money(v.cost.fuelCost)],
    ['Seats', (v) => v.seats],
    ['Luggage', (v) => `${v.luggageBags} bags`],
    ['Cargo', (v) => `${v.cargoM3}m³`],
    ['Transmission', (v) => v.transmission],
    ['Insurance excess', (v) => money(v.excess)],
    ['Min driver age', (v) => `${v.minDriverAge}+`],
    ['Under-25', (v) => (v.allowsUnder25 ? 'Allowed' : 'No')],
    ['Rating', (v) => `${v.supplierRating} (${fmtNum(v.reviews)})`],
    ['Cancellation', (v) => v.cancellation],
  ]
  return (
    <Card className="mb-6 overflow-x-auto p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-300">
          <GitCompareArrows className="h-4 w-4 text-cyan-400" /> Side-by-side
        </div>
        <button onClick={onClear} className="text-xs text-neutral-500 hover:text-white">Clear</button>
      </div>
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr>
            <th className="w-40" />
            {vans.map((v) => (
              <th key={v.id} className="px-3 pb-3 text-left align-bottom">
                <div className="font-bold text-white">{v.name}</div>
                {v.tag && <div className="text-[11px] text-fuchsia-300">{v.tag}</div>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, fn]) => (
            <tr key={label} className="border-t border-white/5">
              <td className="py-2 text-neutral-500">{label}</td>
              {vans.map((v) => <td key={v.id} className="px-3 py-2 font-medium text-neutral-200">{fn(v)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

function TransportBudget({ transport }) {
  const booked = transport.filter((t) => t.status === 'booked')
  const saved = transport.filter((t) => t.status === 'saved')
  const sum = (arr) => arr.reduce((s, t) => s + (Number(t.total) || 0), 0)
  return (
    <Card className="mt-2 flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-2 text-sm text-neutral-400">
        <Wallet className="h-4 w-4 text-cyan-400" /> Transport budget
      </div>
      <div className="flex gap-6 text-sm">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-neutral-500">In itinerary</div>
          <div className="font-bold text-emerald-300">{money(sum(booked))}</div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-neutral-500">Saved options</div>
          <div className="font-bold text-neutral-300">{money(sum(saved))}</div>
        </div>
      </div>
    </Card>
  )
}
