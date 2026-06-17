import { useMemo, useState } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom'
import {
  ArrowLeft, MapPin, Mail, Phone, Send, Hotel, Clock, Users, Cable, UtensilsCrossed,
  FileText, ListChecks, Megaphone, Trash2, Plus, Check, Star, Car, Calculator, Download,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import { generateSettlementPDF } from '../store/pdf'
import { Card, Badge, Button, ProgressBar, fmtMoney, fmtNum, fmtDate, fmtDateShort } from '../components/ui'

const TABS = [
  { id: 'overview', label: 'Overview', icon: FileText },
  { id: 'contact', label: 'Venue Contact', icon: Phone },
  { id: 'messages', label: 'Messages', icon: Send },
  { id: 'stay', label: 'Accommodation', icon: Hotel },
  { id: 'schedule', label: 'Schedule', icon: Clock },
  { id: 'guests', label: 'Guest List', icon: Users },
  { id: 'tech', label: 'Tech Rider', icon: Cable },
  { id: 'hospitality', label: 'Hospitality', icon: UtensilsCrossed },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'tasks', label: 'Tasks', icon: ListChecks },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'settlement', label: 'Settlement', icon: Calculator },
]

const statusTone = { Confirmed: 'green', Pending: 'amber', Cancelled: 'red', Hold: 'blue' }

export default function ShowFile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const app = useApp()
  const show = app.state.shows.find((s) => s.id === id)
  const [tab, setTab] = useState('overview')

  if (!show) return <Navigate to="/shows" replace />

  const net = show.forecast.revenue - show.forecast.productionCost - show.venue.hire

  return (
    <div>
      <button onClick={() => navigate('/shows')} className="mb-4 flex items-center gap-2 text-sm text-neutral-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> All shows
      </button>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">{show.cityName}</h1>
          <div className="mt-1 flex items-center gap-2 text-neutral-400">
            <MapPin className="h-4 w-4" /> {show.venue.name} · {fmtDate(show.date)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {['Pending', 'Hold', 'Confirmed'].map((st) => (
            <button
              key={st}
              onClick={() => app.setShowStatus(show.id, st)}
              className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                show.status === st ? 'border-white bg-white text-black' : 'border-white/10 text-neutral-400 hover:border-white/30'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-white/10 pb-px">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
              tab === t.id ? 'border-cyan-400 text-white' : 'border-transparent text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <Overview show={show} net={net} />}
      {tab === 'contact' && <Contact show={show} artist={app.state.artist} tour={app.state.tour} />}
      {tab === 'messages' && <Messages show={show} app={app} />}
      {tab === 'stay' && <Accommodation show={show} app={app} />}
      {tab === 'schedule' && <Schedule show={show} app={app} />}
      {tab === 'guests' && <Guests show={show} app={app} />}
      {tab === 'tech' && <Rider show={show} app={app} field="techRider" placeholder="Stage plot, input list, backline, monitoring, technical requirements…" />}
      {tab === 'hospitality' && <Rider show={show} app={app} field="hospitalityRider" placeholder="Food, drinks, green room requirements, dietary needs…" />}
      {tab === 'documents' && <Documents show={show} app={app} />}
      {tab === 'tasks' && <Tasks show={show} app={app} />}
      {tab === 'marketing' && <Marketing show={show} app={app} />}
      {tab === 'settlement' && <Settlement show={show} app={app} artist={app.state.artist} />}
    </div>
  )
}

function Tile({ label, value, tone = 'text-white' }) {
  return (
    <Card className="p-4">
      <div className="text-xs uppercase tracking-wider text-neutral-500">{label}</div>
      <div className={`mt-1 text-xl font-bold ${tone}`}>{value}</div>
    </Card>
  )
}

function Overview({ show, net }) {
  const f = show.forecast
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="Capacity" value={fmtNum(show.venue.cap)} />
        <Tile label="Status" value={show.status} tone={show.status === 'Confirmed' ? 'text-emerald-300' : 'text-amber-300'} />
        <Tile label="Exp. ticket sales" value={fmtNum(f.expectedTickets)} />
        <Tile label="Capacity filled" value={`${f.capacityFilled}%`} />
        <Tile label="Revenue forecast" value={fmtMoney(f.revenue)} />
        <Tile label="Venue hire" value={fmtMoney(show.venue.hire)} tone="text-rose-300" />
        <Tile label="Production cost" value={fmtMoney(f.productionCost)} tone="text-rose-300" />
        <Tile label="Profit forecast" value={fmtMoney(net)} tone={net > 0 ? 'text-emerald-300' : 'text-rose-300'} />
      </div>
      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-neutral-400">Projected capacity fill</span>
          <span className="font-semibold">{f.capacityFilled}% · {fmtNum(f.expectedTickets)}/{fmtNum(show.venue.cap)}</span>
        </div>
        <ProgressBar value={f.capacityFilled} tone={f.capacityFilled >= 70 ? 'green' : 'amber'} />
        <p className="mt-3 text-sm text-neutral-500">
          Confidence {f.confidence}% · ticket price {fmtMoney(f.ticketPrice)}. Forecasts update from your audience demand in this market.
        </p>
      </Card>
    </div>
  )
}

function Contact({ show, artist, tour }) {
  const v = show.venue
  const rows = [
    { label: 'Venue manager', value: v.manager },
    { label: 'Email', value: v.email },
    { label: 'Phone', value: v.phone },
    { label: 'Booking status', value: show.bookingStatus },
  ]
  const artistName = artist?.name || 'our artist'
  const subject = `Booking enquiry — ${artistName} · ${show.cityName} · ${fmtDate(show.date)}`
  const body = `Kia ora ${v.manager},

I'm reaching out about booking ${artistName}${tour?.name ? ` (${tour.name})` : ''} at ${v.name} on ${fmtDate(show.date)}.

A few quick details:
• Artist: ${artistName}${artist?.genre ? ` (${artist.genre})` : ''}
• Proposed date: ${fmtDate(show.date)}
• Expected draw: ~${fmtNum(show.forecast.expectedTickets)} (venue capacity ${fmtNum(v.cap)})
• Set: full headline show, support TBC

Could you let me know your availability and hire terms for that date? Happy to send a tech rider and EPK.

Ngā mihi,
${artistName}`
  const enquiry = `mailto:${v.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  return (
    <Card className="divide-y divide-white/5">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-neutral-500">{r.label}</span>
          <span className="font-medium">{r.value}</span>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <Button size="sm" variant="accent" onClick={() => (window.location.href = enquiry)}>
          <Send className="h-4 w-4" /> Send booking enquiry
        </Button>
        <Button size="sm" variant="ghost" onClick={() => (window.location.href = `mailto:${v.email}`)}>
          <Mail className="h-4 w-4" /> Email
        </Button>
        <Button size="sm" variant="ghost" onClick={() => (window.location.href = `tel:${v.phone}`)}>
          <Phone className="h-4 w-4" /> Call
        </Button>
        <span className="text-xs text-neutral-600">Opens your mail app with a pre-filled enquiry.</span>
      </div>
    </Card>
  )
}

function Messages({ show, app }) {
  const [body, setBody] = useState('')
  const send = () => {
    if (!body.trim()) return
    app.sendMessage(show.id, body.trim())
    setBody('')
  }
  return (
    <Card className="flex h-[28rem] flex-col">
      <div className="border-b border-white/10 px-5 py-3 text-sm text-neutral-400">
        All communication with {show.venue.name} — {show.venue.manager}
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {show.messages.length === 0 ? (
          <p className="text-center text-sm text-neutral-600">No messages yet. Reach out to the venue below.</p>
        ) : (
          show.messages.map((m) => (
            <div key={m.id} className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-cyan-500/15 px-4 py-2.5">
              <div className="text-sm">{m.body}</div>
              <div className="mt-1 text-[10px] text-neutral-500">
                {new Date(m.at).toLocaleString('en-NZ', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))
        )}
      </div>
      <div className="flex gap-2 border-t border-white/10 p-3">
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={`Message ${show.venue.manager}…`}
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm placeholder:text-neutral-600 focus:border-white/30 focus:outline-none"
        />
        <Button onClick={send}><Send className="h-4 w-4" /></Button>
      </div>
    </Card>
  )
}

function Accommodation({ show, app }) {
  const tagTone = { 'Best Value': 'green', Cheapest: 'blue', Closest: 'violet', Premium: 'amber' }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {show.accommodation.map((a) => {
        const chosen = show.chosenStay === a.tag
        return (
          <Card key={a.tag} className={`p-5 ${chosen ? 'border-emerald-500/40 bg-emerald-500/5' : ''}`}>
            <div className="flex items-start justify-between">
              <div>
                <Badge tone={tagTone[a.tag]}>{a.tag}</Badge>
                <div className="mt-2 text-lg font-bold">{a.name}</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold">{fmtMoney(a.price)}</div>
                <div className="text-xs text-neutral-500">/night</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-neutral-400">
              <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {a.rating}</span>
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {a.distance}</span>
              <span className="flex items-center gap-1"><Car className="h-3.5 w-3.5" /> {a.parking ? 'Parking' : 'No parking'}</span>
              <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Up to {a.crew}</span>
            </div>
            <Button
              size="sm"
              variant={chosen ? 'ghost' : 'primary'}
              className="mt-4 w-full"
              onClick={() => app.chooseStay(show.id, chosen ? null : a.tag)}
            >
              {chosen ? <><Check className="h-4 w-4 text-emerald-400" /> Selected</> : 'Select'}
            </Button>
          </Card>
        )
      })}
    </div>
  )
}

function Schedule({ show, app }) {
  return (
    <Card className="divide-y divide-white/5">
      {show.schedule.map((it) => (
        <div key={it.id} className="flex items-center justify-between px-5 py-3.5">
          <span className="font-medium">{it.label}</span>
          <input
            type="time"
            value={it.time}
            onChange={(e) => app.updateSchedule(show.id, it.id, e.target.value)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm focus:border-white/30 focus:outline-none"
          />
        </div>
      ))}
    </Card>
  )
}

function Guests({ show, app }) {
  const [name, setName] = useState('')
  const [pass, setPass] = useState('+1')
  const [note, setNote] = useState('')
  const add = () => {
    if (!name.trim()) return
    app.addGuest(show.id, { name: name.trim(), pass, note: note.trim() })
    setName('')
    setNote('')
  }
  const totalHeads = show.guestList.reduce((s, g) => s + 1 + (parseInt(g.pass.replace('+', '')) || 0), 0)
  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Guest name"
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm placeholder:text-neutral-600 focus:border-white/30 focus:outline-none" />
          <select value={pass} onChange={(e) => setPass(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm focus:outline-none">
            {['+0', '+1', '+2', '+3'].map((p) => <option key={p} className="bg-neutral-900">{p}</option>)}
          </select>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)"
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm placeholder:text-neutral-600 focus:border-white/30 focus:outline-none" />
          <Button onClick={add}><Plus className="h-4 w-4" /> Add</Button>
        </div>
      </Card>
      <div className="flex items-center justify-between px-1 text-sm text-neutral-400">
        <span>{show.guestList.length} guests</span>
        <span>{totalHeads} heads on the door</span>
      </div>
      {show.guestList.length > 0 && (
        <Card className="divide-y divide-white/5">
          {show.guestList.map((g) => (
            <div key={g.id} className="flex items-center gap-3 px-5 py-3">
              <span className="font-medium">{g.name}</span>
              <Badge tone="violet">{g.pass}</Badge>
              {g.note && <span className="text-sm text-neutral-500">{g.note}</span>}
              <button onClick={() => app.removeGuest(show.id, g.id)} className="ml-auto text-neutral-600 hover:text-rose-400">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}

function Rider({ show, app, field, placeholder }) {
  return (
    <Card className="p-5">
      <textarea
        value={show[field]}
        onChange={(e) => app.setRider(show.id, field, e.target.value)}
        placeholder={placeholder}
        rows={12}
        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-relaxed placeholder:text-neutral-600 focus:border-white/30 focus:outline-none"
      />
      <p className="mt-2 text-xs text-neutral-600">Saved automatically. Attach files in the Documents tab.</p>
    </Card>
  )
}

function Documents({ show, app }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('Contract')
  const add = () => {
    if (!name.trim()) return
    app.addDocument(show.id, { name: name.trim(), type })
    setName('')
  }
  const tone = { Contract: 'green', Rider: 'blue', Invoice: 'amber', Poster: 'violet', EPK: 'neutral' }
  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Document name (e.g. Venue contract.pdf)"
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm placeholder:text-neutral-600 focus:border-white/30 focus:outline-none" />
          <select value={type} onChange={(e) => setType(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm focus:outline-none">
            {['Contract', 'Rider', 'Invoice', 'Poster', 'EPK'].map((t) => <option key={t} className="bg-neutral-900">{t}</option>)}
          </select>
          <Button onClick={add}><Plus className="h-4 w-4" /> Add</Button>
        </div>
      </Card>
      {show.documents.length === 0 ? (
        <p className="px-1 text-sm text-neutral-600">No documents yet. Store contracts, riders, invoices, posters and EPKs here.</p>
      ) : (
        <Card className="divide-y divide-white/5">
          {show.documents.map((d) => (
            <div key={d.id} className="flex items-center gap-3 px-5 py-3">
              <FileText className="h-4 w-4 text-neutral-500" />
              <span className="font-medium">{d.name}</span>
              <Badge tone={tone[d.type]}>{d.type}</Badge>
              <button onClick={() => app.removeDocument(show.id, d.id)} className="ml-auto text-neutral-600 hover:text-rose-400">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}

function Tasks({ show, app }) {
  const done = show.tasks.filter((t) => t.done).length
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-neutral-400">Auto-generated checklist</span>
          <span className="font-semibold">{done}/{show.tasks.length} done</span>
        </div>
        <ProgressBar value={(done / show.tasks.length) * 100} tone={done === show.tasks.length ? 'green' : 'accent'} />
      </Card>
      <Card className="divide-y divide-white/5">
        {show.tasks.map((t) => (
          <button key={t.id} onClick={() => app.toggleTask(show.id, t.id)} className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-white/[0.02]">
            <span className={`flex h-5 w-5 items-center justify-center rounded-md border ${t.done ? 'border-emerald-400 bg-emerald-400 text-black' : 'border-white/20'}`}>
              {t.done && <Check className="h-3.5 w-3.5" />}
            </span>
            <span className={t.done ? 'text-neutral-500 line-through' : 'font-medium'}>{t.label}</span>
          </button>
        ))}
      </Card>
    </div>
  )
}

function Settlement({ show, app, artist }) {
  const f = show.forecast
  const init = show.settlement || {
    ticketsSold: f.expectedTickets,
    ticketPrice: f.ticketPrice,
    merchSales: 0,
    venueCosts: show.venue.hire,
    travelCosts: 0,
    accomCosts: show.chosenStay ? (show.accommodation.find((a) => a.tag === show.chosenStay)?.price || 0) : 0,
  }
  const [form, setForm] = useState(init)
  const num = (v) => (parseFloat(v) || 0)
  const ticketRevenue = num(form.ticketsSold) * num(form.ticketPrice)
  const gross = ticketRevenue + num(form.merchSales)
  const totalCosts = num(form.venueCosts) + num(form.travelCosts) + num(form.accomCosts)
  const net = gross - totalCosts
  const set = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }))

  const summary = { ...form, ticketsSold: num(form.ticketsSold), ticketPrice: num(form.ticketPrice), merchSales: num(form.merchSales), venueCosts: num(form.venueCosts), travelCosts: num(form.travelCosts), accomCosts: num(form.accomCosts), ticketRevenue, gross, totalCosts, net }

  const exportPdf = () => {
    app.saveSettlement(show.id, summary)
    generateSettlementPDF({ ...show, settlement: summary }, artist)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <div className="mb-4 text-sm font-semibold text-neutral-300">Income</div>
        <div className="grid grid-cols-2 gap-3">
          <MoneyInput label="Tickets sold" value={form.ticketsSold} onChange={set('ticketsSold')} />
          <MoneyInput label="Ticket price" value={form.ticketPrice} onChange={set('ticketPrice')} prefix="$" />
          <MoneyInput label="Merch sales" value={form.merchSales} onChange={set('merchSales')} prefix="$" />
        </div>
        <div className="mb-4 mt-6 text-sm font-semibold text-neutral-300">Costs</div>
        <div className="grid grid-cols-2 gap-3">
          <MoneyInput label="Venue costs" value={form.venueCosts} onChange={set('venueCosts')} prefix="$" />
          <MoneyInput label="Travel" value={form.travelCosts} onChange={set('travelCosts')} prefix="$" />
          <MoneyInput label="Accommodation" value={form.accomCosts} onChange={set('accomCosts')} prefix="$" />
        </div>
      </Card>

      <Card className="flex flex-col p-5">
        <div className="mb-4 text-sm font-semibold text-neutral-300">Settlement Summary</div>
        <div className="space-y-2.5 text-sm">
          <Line label="Ticket revenue" value={fmtMoney(ticketRevenue)} />
          <Line label="Merch sales" value={fmtMoney(num(form.merchSales))} />
          <Line label="Gross Revenue" value={fmtMoney(gross)} bold />
          <div className="h-px bg-white/10" />
          <Line label="Total Costs" value={fmtMoney(totalCosts)} tone="text-rose-300" />
          <div className="h-px bg-white/10" />
        </div>
        <div className={`mt-4 rounded-xl p-4 ${net >= 0 ? 'bg-emerald-500/15' : 'bg-rose-500/15'}`}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-wider text-neutral-300">Net Profit</span>
            <span className={`text-2xl font-bold ${net >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{fmtMoney(net)}</span>
          </div>
        </div>
        <Button variant="accent" className="mt-4" onClick={exportPdf}>
          <Download className="h-4 w-4" /> Save & generate PDF
        </Button>
      </Card>
    </div>
  )
}

function MoneyInput({ label, value, onChange, prefix }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-neutral-500">{label}</span>
      <div className="mt-1 flex items-center rounded-xl border border-white/10 bg-white/5 px-3 focus-within:border-white/30">
        {prefix && <span className="text-sm text-neutral-500">{prefix}</span>}
        <input type="number" value={value} onChange={onChange} className="w-full bg-transparent px-2 py-2.5 text-sm focus:outline-none" />
      </div>
    </label>
  )
}

function Line({ label, value, bold, tone = 'text-white' }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-neutral-400">{label}</span>
      <span className={`${bold ? 'font-bold' : 'font-medium'} ${tone}`}>{value}</span>
    </div>
  )
}

function Marketing({ show, app }) {
  const done = show.marketing.filter((m) => m.done).length
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-neutral-400">Promotion timeline — generated from show date</span>
          <span className="font-semibold">{done}/{show.marketing.length} complete</span>
        </div>
        <ProgressBar value={(done / show.marketing.length) * 100} tone="accent" />
      </Card>
      <div className="relative space-y-2 pl-6">
        <div className="absolute bottom-2 left-2 top-2 w-px bg-white/10" />
        {show.marketing.map((m) => (
          <div key={m.id} className="relative">
            <span className={`absolute -left-[18px] top-4 h-3 w-3 rounded-full border-2 ${m.done ? 'border-emerald-400 bg-emerald-400' : 'border-white/30 bg-[#070708]'}`} />
            <Card className="flex items-center gap-3 p-4">
              <div className="w-24 shrink-0">
                <div className="text-sm font-bold">{m.when}</div>
                <div className="text-xs text-neutral-500">{fmtDateShort(m.date)}</div>
              </div>
              <span className={`flex-1 ${m.done ? 'text-neutral-500 line-through' : 'font-medium'}`}>{m.label}</span>
              <Button size="sm" variant={m.done ? 'ghost' : 'primary'} onClick={() => app.toggleMarketing(show.id, m.id)}>
                {m.done ? <><Check className="h-4 w-4 text-emerald-400" /> Done</> : 'Mark done'}
              </Button>
            </Card>
          </div>
        ))}
      </div>
    </div>
  )
}
