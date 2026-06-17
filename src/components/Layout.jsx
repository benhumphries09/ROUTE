import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Flame, MapPinned, CalendarDays, Settings2, Music2, Users, Megaphone, Route, Navigation, Plug } from 'lucide-react'
import { useApp } from '../store/AppContext'

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/demand', label: 'Demand', icon: Flame },
  { to: '/plan', label: 'Plan Tour', icon: MapPinned },
  { to: '/shows', label: 'Shows', icon: CalendarDays },
  { to: '/map', label: 'Route Map', icon: Route },
  { to: '/transport', label: 'Transport', icon: Navigation },
  { to: '/marketing', label: 'Marketing', icon: Megaphone },
  { to: '/crew', label: 'Crew', icon: Users },
  { to: '/connections', label: 'Connections', icon: Plug },
]

export default function Layout({ children }) {
  const { state, reset } = useApp()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen text-white">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/10 bg-black/30 px-4 py-6 backdrop-blur-xl md:flex">
        <button onClick={() => navigate('/dashboard')} className="group mb-8 flex items-center gap-2 px-2 text-left">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 bg-[length:200%_auto] shadow-glow-sm transition-all duration-500 group-hover:bg-right group-hover:shadow-glow animate-gradient">
            <Music2 className="h-4 w-4 text-black" />
          </span>
          <span className="text-xl font-black tracking-tight text-gradient text-gradient-anim font-display">ROUTE</span>
        </button>

        <nav className="flex flex-col gap-1">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-white/10 text-white shadow-glow-sm before:absolute before:left-0 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-gradient-to-b before:from-fuchsia-400 before:to-cyan-400'
                    : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <n.icon className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110" />
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="text-sm font-semibold text-white">{state.artist.name || 'Artist'}</div>
            <div className="text-xs text-neutral-500">{state.artist.genre}</div>
          </div>
          <button
            onClick={() => {
              if (confirm('Reset all ROUTE data?')) {
                reset()
                navigate('/')
              }
            }}
            className="mt-3 flex w-full items-center gap-2 px-2 text-xs text-neutral-600 hover:text-neutral-400"
          >
            <Settings2 className="h-3.5 w-3.5" /> Reset data
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-white/10 bg-black/50 px-4 py-3 backdrop-blur-xl md:hidden">
          <span className="text-lg font-black tracking-tight text-gradient font-display">ROUTE</span>
          <nav className="flex gap-1 overflow-x-auto">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
                    isActive ? 'bg-white/10 text-white' : 'text-neutral-400'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 animate-fade-up px-4 py-6 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  )
}
