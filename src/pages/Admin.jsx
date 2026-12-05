import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import {
  LogOut, CalendarCheck, Inbox, Star, BarChart3, LifeBuoy, LayoutDashboard, Phone, Mail, MessageSquare,
  CheckCircle2, RotateCcw, Trash2, Download, RefreshCw, ExternalLink, CalendarPlus, Search, Send, Eye, EyeOff,
  Clock, AlertCircle, Copy,
} from 'lucide-react'
import supabase from '../assets/lib/supabaseClient'
import Spinner from '../assets/components/Spinner'
import { site } from '../data/site'

/* ---------------------------------------------------------------- helpers */

const TZ = 'Australia/Brisbane'

// Today's date in Brisbane as YYYY-MM-DD
const todayIso = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const fmtDay = (iso) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }) : 'No day given'

const fmtTime = (t) => {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`
}

const timeAgo = (ts) => {
  const mins = Math.round((Date.now() - new Date(ts).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? 's' : ''} ago`
  const days = Math.round(hrs / 24)
  return `${days} day${days > 1 ? 's' : ''} ago`
}

const relativeDay = (iso, today) => {
  if (!iso) return ''
  if (iso === today) return 'Today'
  if (iso === addDays(today, 1)) return 'Tomorrow'
  if (iso < today) return 'Past'
  return ''
}

const telHref = (phone) => `tel:${(phone || '').replace(/[^\d+]/g, '')}`
const smsHref = (phone, body) => `sms:${(phone || '').replace(/[^\d+]/g, '')}?&body=${encodeURIComponent(body)}`
const mailHref = (to, subject, body) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

const confirmEmail = (b) => {
  const when = `${fmtDay(b.preferred_day)} at ${fmtTime(b.preferred_time)} (Brisbane time)`
  return mailHref(
    b.email,
    `Your free chat with ${site.name} is confirmed`,
    `Hi ${b.first_name},\n\nThanks for booking a free chat with ${site.name}. I'm confirming your call on ${when}.\n\nI'll call you on ${b.phone}. If that time no longer suits, just reply to this email or call me on ${site.phone}.\n\nTalk soon,\n${site.brokerFirstName}\n${site.name}\n${site.phone}`,
  )
}

const confirmSms = (b) =>
  `Hi ${b.first_name}, it's ${site.brokerFirstName} from ${site.name}. Confirming your free chat on ${fmtDay(b.preferred_day)} at ${fmtTime(b.preferred_time)}. I'll call you then. Reply here if you need to change it.`

// Google Calendar "add event" link for a 15 minute call
const calendarHref = (b) => {
  if (!b.preferred_day || !b.preferred_time) return null
  const day = b.preferred_day.replaceAll('-', '')
  const [h, m] = b.preferred_time.split(':').map(Number)
  const endMin = h * 60 + m + 15
  const start = `${day}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00`
  const end = `${day}T${String(Math.floor(endMin / 60)).padStart(2, '0')}${String(endMin % 60).padStart(2, '0')}00`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Call ${b.first_name} ${b.last_name} (${site.shortName} free chat)`,
    dates: `${start}/${end}`,
    ctz: TZ,
    details: `Phone: ${b.phone}\nEmail: ${b.email}\nTopic: ${b.topic || ''}`,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

function downloadCsv(filename, rows) {
  if (!rows.length) return
  const cols = Object.keys(rows[0])
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  URL.revokeObjectURL(url)
}

/* ------------------------------------------------------------- small bits */

function Tile({ icon: Icon, label, value, note, tone = 'brand', onClick }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700',
    gold: 'bg-gold-100 text-gold-600',
    red: 'bg-red-50 text-red-600',
    green: 'bg-emerald-50 text-emerald-700',
  }
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={`panel flex items-center gap-4 p-5 text-left sm:p-5 ${onClick ? 'transition hover:border-brand-300' : ''}`}>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>
        <Icon className="h-6 w-6" />
      </span>
      <span>
        <span className="block text-3xl font-extrabold leading-none text-ink">{value}</span>
        <span className="mt-1 block text-sm font-semibold text-ink-600">{label}</span>
        {note && <span className="block text-xs text-ink-400">{note}</span>}
      </span>
    </Tag>
  )
}

function Badge({ children, tone = 'gray' }) {
  const tones = {
    gray: 'bg-surface text-ink-600',
    gold: 'bg-gold-100 text-ink-700',
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    brand: 'bg-brand-50 text-brand-700',
  }
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>
}

function ActionLink({ href, icon: Icon, children, primary, external }) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-bold transition ${
        primary ? 'bg-brand-700 text-white hover:bg-brand-600' : 'border border-line bg-white text-ink-700 hover:border-brand-300 hover:bg-brand-50'
      }`}
    >
      <Icon className="h-4 w-4" /> {children}
    </a>
  )
}

function ActionButton({ onClick, icon: Icon, children, tone = 'default', disabled }) {
  const tones = {
    default: 'border border-line bg-white text-ink-700 hover:border-brand-300 hover:bg-brand-50',
    green: 'bg-emerald-600 text-white hover:bg-emerald-500',
    danger: 'border border-line bg-white text-ink-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600',
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-bold transition disabled:opacity-50 ${tones[tone]}`}>
      <Icon className="h-4 w-4" /> {children}
    </button>
  )
}

function Notes({ value, onSave }) {
  const [text, setText] = useState(value || '')
  const [saved, setSaved] = useState(false)
  return (
    <div className="mt-4">
      <label className="mb-1 block text-xs font-bold uppercase tracking-[0.1em] text-ink-400">Private notes</label>
      <textarea
        rows={2}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setSaved(false)
        }}
        onBlur={async () => {
          if ((value || '') === text) return
          if (await onSave(text)) setSaved(true)
        }}
        placeholder="Only you can see this. Saves when you click away."
        className="field min-h-[60px] resize-y py-2 text-[15px]"
      />
      {saved && <p className="mt-1 text-xs font-semibold text-emerald-700">Saved</p>}
    </div>
  )
}

function Empty({ children }) {
  return <p className="rounded-2xl border-2 border-dashed border-line p-10 text-center text-ink-500">{children}</p>
}

function FilterChips({ value, onChange, options }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} type="button" onClick={() => onChange(o.id)} className={`chip ${value === o.id ? 'chip-active' : ''}`}>
          {o.label}
          {o.count != null && <span className={`rounded-full px-2 text-xs ${value === o.id ? 'bg-white/20' : 'bg-surface'}`}>{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ page */

export default function Admin() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('overview')
  const [bookings, setBookings] = useState([])
  const [contacts, setContacts] = useState([])
  const [reviews, setReviews] = useState([])
  const [views, setViews] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [lastLoaded, setLastLoaded] = useState(null)

  const load = useCallback(async (quiet) => {
    if (quiet) setRefreshing(true)
    const since = new Date(Date.now() - 30 * 86400000).toISOString()
    const [b, c, r, v] = await Promise.all([
      supabase.from('bookings').select('*').order('created_at', { ascending: false }),
      supabase.from('contacts').select('*').order('created_at', { ascending: false }),
      supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
      supabase.from('page_views').select('created_at, page_path').gte('created_at', since).limit(20000),
    ])
    const firstError = b.error || c.error || r.error || v.error
    setError(firstError ? `Some data could not be loaded (${firstError.message}). Try Refresh, or log out and back in.` : '')
    if (!b.error) setBookings(b.data || [])
    if (!c.error) setContacts(c.data || [])
    if (!r.error) setReviews(r.data || [])
    if (!v.error) setViews(v.data || [])
    setLastLoaded(new Date())
    setLoading(false)
    setRefreshing(false)
  }, [])

  // Load now, every minute, and whenever the tab comes back into focus
  useEffect(() => {
    load()
    const id = setInterval(() => load(true), 60000)
    const onFocus = () => load(true)
    window.addEventListener('focus', onFocus)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', onFocus)
    }
  }, [load])

  const update = async (table, id, values, setter) => {
    const { error } = await supabase.from(table).update(values).eq('id', id)
    if (error) {
      window.alert(`Could not save that change: ${error.message}`)
      return false
    }
    setter((rows) => rows.map((row) => (row.id === id ? { ...row, ...values } : row)))
    return true
  }

  const remove = async (table, id, setter, what) => {
    if (!window.confirm(`Delete this ${what} for good? This cannot be undone.`)) return
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) return window.alert(`Could not delete: ${error.message}`)
    setter((rows) => rows.filter((row) => row.id !== id))
  }

  const today = todayIso()
  const toConfirm = bookings.filter((b) => !b.confirmed && !b.completed && (!b.preferred_day || b.preferred_day >= today))
  const upcoming = bookings
    .filter((b) => !b.completed && b.preferred_day && b.preferred_day >= today)
    .sort((a, b) => `${a.preferred_day}${a.preferred_time}`.localeCompare(`${b.preferred_day}${b.preferred_time}`))
  const overdue = bookings.filter((b) => !b.completed && b.preferred_day && b.preferred_day < today)
  const newEnquiries = contacts.filter((c) => !c.handled)
  const pendingReviews = reviews.filter((r) => !r.approved)

  // Browser tab shows how many things need action
  useEffect(() => {
    const n = toConfirm.length + newEnquiries.length + pendingReviews.length
    document.title = n ? `(${n}) Admin | ${site.name}` : `Admin | ${site.name}`
  }, [toConfirm.length, newEnquiries.length, pendingReviews.length])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const tabs = [
    { id: 'overview', label: 'Today', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck, count: toConfirm.length + overdue.length },
    { id: 'enquiries', label: 'Enquiries', icon: Inbox, count: newEnquiries.length },
    { id: 'reviews', label: 'Reviews', icon: Star, count: pendingReviews.length },
    { id: 'stats', label: 'Website stats', icon: BarChart3 },
    { id: 'help', label: 'Help', icon: LifeBuoy },
  ]

  return (
    <div className="min-h-screen bg-surface text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/logo-mark.png" alt="" className="h-9 w-9 object-contain" />
            <div className="leading-tight">
              <p className="font-extrabold">{site.name}</p>
              <p className="text-xs font-semibold text-ink-500">Admin dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => load(true)} className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-line px-3 text-sm font-bold text-ink-700 hover:bg-brand-50 sm:px-4" title="Refresh">
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /> <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link to="/" target="_blank" className="hidden min-h-[40px] items-center gap-2 rounded-full border border-line px-4 text-sm font-bold text-ink-700 hover:bg-brand-50 md:inline-flex">
              <ExternalLink className="h-4 w-4" /> View website
            </Link>
            <button type="button" onClick={handleLogout} className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-white hover:bg-ink-700">
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 sm:px-4" aria-label="Dashboard sections">
          {tabs.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-2 border-b-[3px] px-3 py-3 text-sm font-bold transition sm:px-4 ${
                tab === id ? 'border-brand-700 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
              {!!count && <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">{count}</span>}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /> {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-24 text-brand-600">
            <Spinner className="h-8 w-8" />
          </div>
        ) : (
          <>
            {tab === 'overview' && <Overview {...{ today, upcoming, toConfirm, overdue, newEnquiries, pendingReviews, views, setTab, lastLoaded }} />}
            {tab === 'bookings' && <Bookings {...{ bookings, today, update, remove, setBookings }} />}
            {tab === 'enquiries' && <Enquiries {...{ contacts, update, remove, setContacts }} />}
            {tab === 'reviews' && <Reviews {...{ reviews, update, remove, setReviews }} />}
            {tab === 'stats' && <Stats {...{ views, bookings, contacts }} />}
            {tab === 'help' && <Help />}
          </>
        )}
      </main>
    </div>
  )
}

/* -------------------------------------------------------------- overview */

function Overview({ today, upcoming, toConfirm, overdue, newEnquiries, pendingReviews, views, setTab, lastLoaded }) {
  const next = upcoming.slice(0, 6)
  const week = upcoming.filter((b) => b.preferred_day <= addDays(today, 6)).length
  const visits7 = views.filter((v) => new Date(v.created_at) > new Date(Date.now() - 7 * 86400000)).length
  const hour = Number(new Intl.DateTimeFormat('en-AU', { timeZone: TZ, hour: 'numeric', hourCycle: 'h23' }).format(new Date()))
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl">
          {greeting}, {site.brokerFirstName}
        </h1>
        <p className="mt-1 text-ink-500">
          {new Date().toLocaleDateString('en-AU', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' })}
          {lastLoaded && <> · updated {lastLoaded.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })}, refreshes every minute</>}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={AlertCircle} tone={toConfirm.length ? 'red' : 'green'} value={toConfirm.length} label="Calls to confirm" note="New requests waiting on you" onClick={() => setTab('bookings')} />
        <Tile icon={CalendarCheck} value={week} label="Calls in the next 7 days" onClick={() => setTab('bookings')} />
        <Tile icon={Inbox} tone={newEnquiries.length ? 'gold' : 'green'} value={newEnquiries.length} label="New enquiries" onClick={() => setTab('enquiries')} />
        <Tile icon={Star} tone="gold" value={pendingReviews.length} label="Reviews to check" note={`${visits7} page views this week`} onClick={() => setTab('reviews')} />
      </div>

      {overdue.length > 0 && (
        <button type="button" onClick={() => setTab('bookings')} className="flex w-full items-center gap-3 rounded-2xl border border-gold-300 bg-gold-100 p-4 text-left text-sm font-semibold text-ink-700">
          <Clock className="h-5 w-5 shrink-0 text-gold-600" />
          {overdue.length} past call{overdue.length > 1 ? 's are' : ' is'} not marked done yet. Open Bookings to tidy up.
        </button>
      )}

      <section className="panel">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl">Upcoming calls</h2>
          <button type="button" onClick={() => setTab('bookings')} className="text-sm font-bold text-brand-700 hover:underline">
            All bookings
          </button>
        </div>
        {next.length === 0 ? (
          <p className="mt-4 text-ink-500">No upcoming calls booked. New requests from the website appear here automatically.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {next.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="w-28 shrink-0">
                  <p className="font-bold">{relativeDay(b.preferred_day, today) || fmtDay(b.preferred_day)}</p>
                  <p className="text-sm text-ink-500">{fmtTime(b.preferred_time)}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {b.first_name} {b.last_name}
                  </p>
                  <p className="truncate text-sm text-ink-500">{(b.topic || '').split('\n')[0]}</p>
                </div>
                {b.confirmed ? <Badge tone="green">Confirmed</Badge> : <Badge tone="red">To confirm</Badge>}
                <ActionLink href={telHref(b.phone)} icon={Phone} primary>
                  Call
                </ActionLink>
              </li>
            ))}
          </ul>
        )}
      </section>

      {newEnquiries.length > 0 && (
        <section className="panel">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">New enquiries</h2>
            <button type="button" onClick={() => setTab('enquiries')} className="text-sm font-bold text-brand-700 hover:underline">
              All enquiries
            </button>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {newEnquiries.slice(0, 3).map((c) => (
              <li key={c.id} className="py-3">
                <p className="font-semibold">
                  {c.name} <span className="text-sm font-normal text-ink-400">· {timeAgo(c.created_at)}</span>
                </p>
                <p className="line-clamp-2 text-sm text-ink-600">{c.message}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

/* -------------------------------------------------------------- bookings */

function Bookings({ bookings, today, update, remove, setBookings }) {
  const [filter, setFilter] = useState('active')
  const [q, setQ] = useState('')

  const groups = useMemo(() => {
    const byWhen = (a, b) => `${a.preferred_day}${a.preferred_time}`.localeCompare(`${b.preferred_day}${b.preferred_time}`)
    const active = bookings.filter((b) => !b.completed && (!b.preferred_day || b.preferred_day >= today)).sort(byWhen)
    const overdue = bookings.filter((b) => !b.completed && b.preferred_day && b.preferred_day < today).sort(byWhen)
    const done = bookings.filter((b) => b.completed)
    return { active, toConfirm: active.filter((b) => !b.confirmed), overdue, done, all: bookings }
  }, [bookings, today])

  const term = q.trim().toLowerCase()
  const list = groups[filter].filter(
    (b) => !term || [b.first_name, b.last_name, b.email, b.phone, b.topic].some((v) => (v || '').toLowerCase().includes(term)),
  )

  const exportCsv = () =>
    downloadCsv(
      `bookings-${today}.csv`,
      bookings.map((b) => ({
        requested_on: new Date(b.created_at).toLocaleString('en-AU', { timeZone: TZ }),
        first_name: b.first_name,
        last_name: b.last_name,
        email: b.email,
        phone: b.phone,
        call_day: b.preferred_day,
        call_time: b.preferred_time?.slice(0, 5),
        topic: b.topic,
        confirmed: b.confirmed ? 'yes' : 'no',
        done: b.completed ? 'yes' : 'no',
        wants_sms_reminder: b.notify_sms ? 'yes' : 'no',
        marketing_opt_in: b.marketing_opt_in ? 'yes' : 'no',
        notes: b.notes,
      })),
    )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl">Bookings</h1>
          <p className="text-ink-500">Free chat requests from the website. All times are Brisbane time.</p>
        </div>
        <ActionButton onClick={exportCsv} icon={Download} disabled={!bookings.length}>
          Download spreadsheet
        </ActionButton>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterChips
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'active', label: 'Upcoming', count: groups.active.length },
            { id: 'toConfirm', label: 'To confirm', count: groups.toConfirm.length },
            { id: 'overdue', label: 'Past, not done', count: groups.overdue.length },
            { id: 'done', label: 'Done', count: groups.done.length },
            { id: 'all', label: 'All', count: groups.all.length },
          ]}
        />
        <label className="relative block lg:w-72">
          <span className="sr-only">Search bookings</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, email" className="field min-h-[44px] pl-10" />
        </label>
      </div>

      {list.length === 0 ? (
        <Empty>{term ? 'No bookings match that search.' : 'Nothing here right now.'}</Empty>
      ) : (
        <ul className="space-y-4">
          {list.map((b) => {
            const rel = relativeDay(b.preferred_day, today)
            const cal = calendarHref(b)
            return (
              <li key={b.id} className={`panel p-5 sm:p-6 ${b.completed ? 'opacity-70' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg">
                      {b.first_name} {b.last_name}
                    </h2>
                    <p className="text-sm text-ink-500">Requested {timeAgo(b.created_at)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {b.completed ? <Badge tone="gray">Done</Badge> : b.confirmed ? <Badge tone="green">Confirmed</Badge> : <Badge tone="red">To confirm</Badge>}
                    {rel === 'Past' && !b.completed && <Badge tone="gold">Past date</Badge>}
                    {b.notify_sms && <Badge tone="brand">Wants SMS reminder</Badge>}
                    {b.marketing_opt_in && <Badge tone="brand">Happy to get updates</Badge>}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 rounded-2xl bg-surface p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-ink-400">Call</p>
                    <p className="font-bold">
                      {rel && rel !== 'Past' ? `${rel}, ` : ''}
                      {fmtDay(b.preferred_day)} · {fmtTime(b.preferred_time)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-ink-400">Phone</p>
                    <a href={telHref(b.phone)} className="font-bold text-brand-700 hover:underline">{b.phone}</a>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-ink-400">Email</p>
                    <a href={`mailto:${b.email}`} className="block truncate font-bold text-brand-700 hover:underline">{b.email}</a>
                  </div>
                </div>

                {b.topic && (
                  <p className="mt-4 flex gap-2 whitespace-pre-line text-[15px] text-ink-700">
                    <MessageSquare className="mt-1 h-4 w-4 shrink-0 text-brand-500" /> {b.topic}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  <ActionLink href={telHref(b.phone)} icon={Phone} primary>Call</ActionLink>
                  {!b.completed && <ActionLink href={confirmEmail(b)} icon={Mail}>Email confirmation</ActionLink>}
                  {!b.completed && <ActionLink href={smsHref(b.phone, confirmSms(b))} icon={Send}>Text confirmation</ActionLink>}
                  {cal && !b.completed && <ActionLink href={cal} icon={CalendarPlus} external>Add to Google Calendar</ActionLink>}
                  {!b.completed && (
                    <ActionButton onClick={() => update('bookings', b.id, { confirmed: !b.confirmed }, setBookings)} icon={b.confirmed ? RotateCcw : CheckCircle2}>
                      {b.confirmed ? 'Unconfirm' : 'Mark confirmed'}
                    </ActionButton>
                  )}
                  <ActionButton tone={b.completed ? 'default' : 'green'} onClick={() => update('bookings', b.id, { completed: !b.completed }, setBookings)} icon={b.completed ? RotateCcw : CheckCircle2}>
                    {b.completed ? 'Reopen' : 'Call done'}
                  </ActionButton>
                  <ActionButton tone="danger" onClick={() => remove('bookings', b.id, setBookings, 'booking')} icon={Trash2}>Delete</ActionButton>
                </div>

                <Notes key={`${b.id}-${b.notes || ''}`} value={b.notes} onSave={(notes) => update('bookings', b.id, { notes }, setBookings)} />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------- enquiries */

function Enquiries({ contacts, update, remove, setContacts }) {
  const [filter, setFilter] = useState('new')
  const list = filter === 'new' ? contacts.filter((c) => !c.handled) : filter === 'handled' ? contacts.filter((c) => c.handled) : contacts

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl">Enquiries</h1>
          <p className="text-ink-500">Messages sent through the Contact page.</p>
        </div>
        <ActionButton
          icon={Download}
          disabled={!contacts.length}
          onClick={() =>
            downloadCsv(
              `enquiries-${todayIso()}.csv`,
              contacts.map((c) => ({
                received: new Date(c.created_at).toLocaleString('en-AU', { timeZone: TZ }),
                name: c.name,
                email: c.email,
                message: c.message,
                replied: c.handled ? 'yes' : 'no',
                notes: c.notes,
              })),
            )
          }
        >
          Download spreadsheet
        </ActionButton>
      </div>

      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[
          { id: 'new', label: 'New', count: contacts.filter((c) => !c.handled).length },
          { id: 'handled', label: 'Replied', count: contacts.filter((c) => c.handled).length },
          { id: 'all', label: 'All', count: contacts.length },
        ]}
      />

      {list.length === 0 ? (
        <Empty>{filter === 'new' ? 'All caught up. No new enquiries.' : 'Nothing here yet.'}</Empty>
      ) : (
        <ul className="space-y-4">
          {list.map((c) => (
            <li key={c.id} className={`panel p-5 sm:p-6 ${c.handled ? 'opacity-70' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg">{c.name}</h2>
                  <a href={`mailto:${c.email}`} className="block truncate text-sm font-semibold text-brand-700 hover:underline">{c.email}</a>
                </div>
                <div className="flex items-center gap-2">
                  {c.handled ? <Badge tone="gray">Replied</Badge> : <Badge tone="gold">New</Badge>}
                  <span className="text-sm text-ink-400">{timeAgo(c.created_at)}</span>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line rounded-2xl bg-surface p-4 text-[15px] text-ink-700">{c.message}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <ActionLink
                  primary
                  icon={Mail}
                  href={mailHref(
                    c.email,
                    `Re: your enquiry to ${site.name}`,
                    `Hi ${(c.name || '').split(' ')[0]},\n\nThanks for getting in touch.\n\n\n\nKind regards,\n${site.brokerFirstName}\n${site.name}\n${site.phone}\n\n---\nYou wrote:\n${c.message}`,
                  )}
                >
                  Reply by email
                </ActionLink>
                <ActionButton tone={c.handled ? 'default' : 'green'} onClick={() => update('contacts', c.id, { handled: !c.handled }, setContacts)} icon={c.handled ? RotateCcw : CheckCircle2}>
                  {c.handled ? 'Mark as new' : 'Mark replied'}
                </ActionButton>
                <ActionButton tone="danger" onClick={() => remove('contacts', c.id, setContacts, 'enquiry')} icon={Trash2}>Delete</ActionButton>
              </div>
              <Notes key={`${c.id}-${c.notes || ''}`} value={c.notes} onSave={(notes) => update('contacts', c.id, { notes }, setContacts)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* --------------------------------------------------------------- reviews */

function Reviews({ reviews, update, remove, setReviews }) {
  const [filter, setFilter] = useState('pending')
  const [copied, setCopied] = useState(false)
  const list = filter === 'pending' ? reviews.filter((r) => !r.approved) : filter === 'live' ? reviews.filter((r) => r.approved) : reviews
  const reviewLink = `${window.location.origin}/review`

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl">Reviews</h1>
          <p className="text-ink-500">Nothing shows on the website until you publish it. The home page shows the 3 newest published reviews.</p>
        </div>
        <ActionButton
          icon={copied ? CheckCircle2 : Copy}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(reviewLink)
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            } catch {
              window.prompt('Copy this link:', reviewLink)
            }
          }}
        >
          {copied ? 'Link copied' : 'Copy review link for clients'}
        </ActionButton>
      </div>

      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[
          { id: 'pending', label: 'Waiting', count: reviews.filter((r) => !r.approved).length },
          { id: 'live', label: 'Published', count: reviews.filter((r) => r.approved).length },
          { id: 'all', label: 'All', count: reviews.length },
        ]}
      />

      {list.length === 0 ? (
        <Empty>{filter === 'pending' ? 'No reviews waiting.' : 'No reviews here yet.'}</Empty>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {list.map((r) => (
            <li key={r.id} className="panel flex flex-col p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg">{r.name}</h2>
                  {r.email && <p className="truncate text-sm text-ink-500">{r.email} (never shown)</p>}
                </div>
                {r.approved ? <Badge tone="green">Published</Badge> : <Badge tone="gold">Waiting</Badge>}
              </div>
              <div className="mt-3 flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={`h-5 w-5 ${s <= r.rating ? 'fill-gold-400 text-gold-400' : 'text-line'}`} />
                ))}
              </div>
              <p className="mt-3 flex-1 text-[15px] text-ink-700">“{r.message}”</p>
              <p className="mt-2 text-xs text-ink-400">Sent {timeAgo(r.created_at)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ActionButton tone={r.approved ? 'default' : 'green'} onClick={() => update('testimonials', r.id, { approved: !r.approved }, setReviews)} icon={r.approved ? EyeOff : Eye}>
                  {r.approved ? 'Hide from website' : 'Publish'}
                </ActionButton>
                <ActionButton tone="danger" onClick={() => remove('testimonials', r.id, setReviews, 'review')} icon={Trash2}>Delete</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ----------------------------------------------------------------- stats */

const pageNames = {
  '/': 'Home',
  '/services': 'Home loans',
  '/calculator': 'Calculator',
  '/booking': 'Book a chat',
  '/contact': 'Contact',
  '/about': 'About',
  '/review': 'Leave a review',
  '/legal': 'Legal and privacy',
}

function Stats({ views, bookings, contacts }) {
  // Only real pages of the site count. Odd paths (bots, link previews, typos) are left out.
  const publicViews = views.filter((v) => pageNames[v.page_path])
  const days = Array.from({ length: 30 }, (_, i) => addDays(todayIso(), i - 29))
  const dayKey = (ts) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts))
  const counts = {}
  publicViews.forEach((v) => {
    const k = dayKey(v.created_at)
    counts[k] = (counts[k] || 0) + 1
  })
  const chart = days.map((d) => ({ date: new Date(`${d}T00:00:00`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }), visits: counts[d] || 0 }))
  const since30 = Date.now() - 30 * 86400000
  const bookings30 = bookings.filter((b) => new Date(b.created_at).getTime() > since30).length
  const enquiries30 = contacts.filter((c) => new Date(c.created_at).getTime() > since30).length
  const visits7 = publicViews.filter((v) => new Date(v.created_at).getTime() > Date.now() - 7 * 86400000).length
  const byPage = {}
  publicViews.forEach((v) => (byPage[v.page_path] = (byPage[v.page_path] || 0) + 1))
  const top = Object.entries(byPage).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const bookingViews = byPage['/booking'] || 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl">Website stats</h1>
        <p className="text-ink-500">Page views over the last 30 days. Visits to the admin pages, bots and broken links are left out.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={BarChart3} value={publicViews.length} label="Page views (30 days)" note={`${visits7} in the last 7 days`} />
        <Tile icon={CalendarCheck} value={bookings30} label="Booking requests (30 days)" />
        <Tile icon={Inbox} value={enquiries30} label="Enquiries (30 days)" />
        <Tile
          icon={CheckCircle2}
          tone="green"
          value={bookingViews ? `${Math.round((bookings30 / bookingViews) * 100)}%` : '–'}
          label="Booking page conversion"
          note="Requests ÷ booking page views"
        />
      </div>

      <section className="panel">
        <h2 className="text-xl">Page views per day</h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chart} margin={{ left: -20, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6E4EF" />
              <XAxis dataKey="date" stroke="#8D8BA4" fontSize={12} interval="preserveStartEnd" minTickGap={24} />
              <YAxis stroke="#8D8BA4" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E6E4EF' }} />
              <Line type="monotone" dataKey="visits" name="Page views" stroke="#4A3F97" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel">
        <h2 className="text-xl">Most viewed pages</h2>
        {top.length === 0 ? (
          <p className="mt-4 text-ink-500">No visits recorded yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {top.map(([path, n]) => (
              <li key={path}>
                <div className="flex justify-between text-sm font-semibold">
                  <span>{pageNames[path] || path}</span>
                  <span className="text-ink-500">{n}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-surface">
                  <div className="h-2 rounded-full bg-brand-500" style={{ width: `${(n / top[0][1]) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ help */

function Help() {
  const items = [
    {
      q: 'How do bookings work?',
      a: 'A client picks a day and time on the Book page. It arrives here as "To confirm". The website does not confirm the time for them, so confirm within one business day (the site promises this). "Email confirmation" and "Text confirmation" open a ready-written message; send it, then press "Mark confirmed". After the call, press "Call done".',
    },
    {
      q: 'Will I get an email when someone books?',
      a: 'Not at the moment. Check this dashboard each morning and afternoon, or keep it open in a browser tab: it refreshes every minute and the tab title shows how many things need you, for example "(2) Admin".',
    },
    {
      q: 'What does "Wants SMS reminder" mean?',
      a: 'The client ticked "Send me a text reminder before the call". Reminders are not sent automatically, so use "Text confirmation" or text them yourself on the day.',
    },
    {
      q: 'What does "Happy to get updates" mean?',
      a: 'They agreed to occasional rate updates and tips. Only send marketing to people with this badge, and always let them unsubscribe (Spam Act). "Download spreadsheet" gives you the full list.',
    },
    {
      q: 'How do reviews work?',
      a: 'Clients leave a review on the Leave a review page. Nothing appears on the website until you press "Publish". Use "Copy review link for clients" to text or email the link after settlement. Never edit, write or pay for reviews: that breaches Australian Consumer Law.',
    },
    {
      q: 'A client asked me to delete their details',
      a: 'Delete their booking or enquiry here. Under the Privacy Act, also remove them from any spreadsheets you have downloaded.',
    },
    {
      q: 'I forgot my password or need a new login',
      a: 'Ask your website manager. Logins are managed in Supabase (Authentication, then Users). For security there is no public sign-up page.',
    },
    {
      q: 'Where is this information stored?',
      a: 'In a Supabase database locked so that only admin logins can read bookings, enquiries and reviewers’ emails. Visitors can only send forms. The website itself is hosted on Namecheap.',
    },
  ]
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl">Help</h1>
        <p className="text-ink-500">How to run bookings, enquiries and reviews from this dashboard.</p>
      </div>
      <section className="panel p-5 sm:p-6">
        <h2 className="text-lg">Daily routine (5 minutes)</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-[15px] text-ink-600">
          <li>Open "Today" and confirm any new calls.</li>
          <li>Reply to new enquiries, then press "Mark replied".</li>
          <li>After each call, press "Call done" and add a private note.</li>
          <li>Once a week, publish good reviews and glance at Website stats.</li>
        </ol>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map(({ q, a }) => (
          <section key={q} className="panel p-5 sm:p-6">
            <h2 className="text-lg">{q}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{a}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
