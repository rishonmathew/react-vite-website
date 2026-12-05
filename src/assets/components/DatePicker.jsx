import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

// A small calendar in the site's own style, used in place of the browser's date box.
// Weekends and days outside [min, max] can't be picked. Values are 'YYYY-MM-DD'.

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parse = (s) => (s ? new Date(`${s}T00:00:00`) : null)
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function DatePicker({ id, value, onChange, min, max, defaultOpen = false, placeholder = 'Choose a date' }) {
  const [open, setOpen] = useState(defaultOpen)
  const minDate = parse(min)
  const maxDate = parse(max)
  const start = parse(value) || minDate || new Date()
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1))
  const wrapRef = useRef(null)
  const gridRef = useRef(null)

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const isDisabled = (d) => {
    const dow = d.getDay()
    if (dow === 0 || dow === 6) return true
    if (minDate && d < minDate) return true
    if (maxDate && d > maxDate) return true
    return false
  }

  // Build the month grid, Monday first
  const first = new Date(month)
  const lead = (first.getDay() + 6) % 7
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < lead; i++) cells.push(null)
  for (let n = 1; n <= daysInMonth; n++) cells.push(new Date(month.getFullYear(), month.getMonth(), n))

  const prevMonth = new Date(month.getFullYear(), month.getMonth() - 1, 1)
  const nextMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1)
  const canPrev = !minDate || prevMonth >= new Date(minDate.getFullYear(), minDate.getMonth(), 1)
  const canNext = !maxDate || nextMonth <= maxDate

  // Arrow keys move between days inside the grid
  const onGridKey = (e) => {
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (!(e.key in steps)) return
    e.preventDefault()
    const buttons = [...gridRef.current.querySelectorAll('button[data-day]')]
    const i = buttons.indexOf(document.activeElement)
    if (i === -1) return
    const target = buttons[Math.min(buttons.length - 1, Math.max(0, i + steps[e.key]))]
    target?.focus()
  }

  const selected = parse(value)
  const label = selected
    ? selected.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })
    : placeholder
  const todayIso = iso(new Date())

  return (
    <div ref={wrapRef} className="relative sm:max-w-xs">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`field flex items-center justify-between gap-3 text-left ${selected ? 'text-ink' : 'text-ink-400'}`}
      >
        <span className="truncate">{label}</span>
        <CalendarDays className="h-5 w-5 shrink-0 text-brand-600" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose a date"
          className="absolute left-0 z-40 mt-2 w-[19.5rem] max-w-[calc(100vw-2.5rem)] rounded-2xl border border-line bg-white p-4 shadow-[0_18px_50px_-12px_rgba(30,20,80,0.25)]"
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMonth(prevMonth)}
              disabled={!canPrev}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-600 transition hover:bg-brand-50 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <p className="font-bold text-ink" aria-live="polite">
              {month.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}
            </p>
            <button
              type="button"
              onClick={() => setMonth(nextMonth)}
              disabled={!canNext}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-600 transition hover:bg-brand-50 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-400">
            {weekdays.map((w) => (
              <span key={w} className="pb-2">{w}</span>
            ))}
          </div>

          <div ref={gridRef} onKeyDown={onGridKey} className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <span key={`blank-${i}`} />
              const v = iso(d)
              const disabled = isDisabled(d)
              const isSel = v === value
              return (
                <button
                  key={v}
                  type="button"
                  data-day={disabled ? undefined : v}
                  disabled={disabled}
                  onClick={() => {
                    onChange(v)
                    setOpen(false)
                  }}
                  aria-pressed={isSel}
                  aria-label={d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })}
                  className={`relative flex h-9 items-center justify-center rounded-full text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                    isSel
                      ? 'bg-brand-600 text-white'
                      : disabled
                        ? 'cursor-default text-ink-400/40'
                        : 'text-ink-700 hover:bg-brand-50 hover:text-brand-700'
                  }`}
                >
                  {d.getDate()}
                  {v === todayIso && !isSel && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-gold-500" />}
                </button>
              )
            })}
          </div>

          <p className="mt-3 border-t border-line pt-3 text-xs text-ink-500">Calls are Monday to Friday, Brisbane time.</p>
        </div>
      )}
    </div>
  )
}
