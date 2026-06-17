export const fmtMoney = (n) =>
  new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(n || 0)

export const fmtNum = (n) => new Intl.NumberFormat('en-NZ').format(Math.round(n || 0))

export const fmtDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })

export const fmtDateShort = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' })

export function Card({ className = '', children, onClick, hover }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm ${
        hover ? 'transition duration-300 hover:-translate-y-0.5 hover:border-neon-fuchsia/40 hover:bg-white/[0.06] hover:shadow-glow-sm cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

export function Stat({ label, value, sub, accent }) {
  return (
    <Card className="p-5">
      <div className="text-xs uppercase tracking-wider text-neutral-500">{label}</div>
      <div className={`mt-2 text-2xl font-bold ${accent || 'text-white'}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-neutral-500">{sub}</div>}
    </Card>
  )
}

const toneMap = {
  green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  red: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  blue: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  violet: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  neutral: 'bg-white/5 text-neutral-300 border-white/10',
}

export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneMap[tone]} ${className}`}>
      {children}
    </span>
  )
}

export function Button({ children, onClick, variant = 'primary', size = 'md', className = '', type = 'button', disabled }) {
  const variants = {
    primary: 'bg-white text-black hover:bg-neutral-200 hover:shadow-glow-sm',
    accent: 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 bg-[length:200%_auto] text-white hover:bg-right-bottom hover:shadow-glow',
    ghost: 'bg-white/5 text-white hover:bg-white/10 hover:border-white/25 border border-white/10',
    danger: 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 border border-rose-500/30',
  }
  const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-300 active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  )
}

export function ProgressBar({ value, tone = 'accent' }) {
  const tones = {
    accent: 'from-indigo-500 to-cyan-400',
    green: 'from-emerald-500 to-emerald-400',
    amber: 'from-amber-500 to-amber-400',
    red: 'from-rose-500 to-rose-400',
  }
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full bg-gradient-to-r ${tones[tone]}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

// Circular score ring (demand / match / health).
export function ScoreRing({ value, size = 88, label, stroke = 8 }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const off = c - (Math.min(100, value) / 100) * c
  // High scores get a neon violet→cyan gradient; mid/low keep semantic amber/rose.
  const gid = `ring-${Math.round(value)}-${size}`
  const stops = value >= 80
    ? ['#a855f7', '#22d3ee']
    : value >= 60
    ? ['#fbbf24', '#f59e0b']
    : ['#fb7185', '#f43f5e']
  const glow = value >= 80 ? 'drop-shadow(0 0 6px rgba(34,211,238,0.5))' : 'none'
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={stops[0]} />
            <stop offset="100%" stopColor={stops[1]} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#${gid})`}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={off}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)', filter: glow }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-xl font-bold text-white">{Math.round(value)}</span>
        {label && <span className="text-[10px] uppercase tracking-wider text-neutral-500">{label}</span>}
      </div>
    </div>
  )
}

export function SectionTitle({ children, sub }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-bold text-white">{children}</h2>
      {sub && <p className="mt-0.5 text-sm text-neutral-500">{sub}</p>}
    </div>
  )
}

export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center">
      {Icon && <Icon className="mb-3 h-8 w-8 text-neutral-600" />}
      <p className="font-semibold text-neutral-300">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-neutral-500">{children}</p>}
    </div>
  )
}
