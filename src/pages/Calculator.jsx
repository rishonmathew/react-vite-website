import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { ArrowRight, Info, PiggyBank, Timer, TrendingDown, Wallet, CalendarClock, RefreshCw, Repeat } from 'lucide-react'
import PageHero from '../assets/components/PageHero'
import SectionHeading from '../assets/components/SectionHeading'
import AnimatedSection from '../assets/components/AnimatedSection'

const FREQ = {
  weekly: { label: 'Weekly', perYear: 52, unit: 'week' },
  fortnightly: { label: 'Fortnightly', perYear: 26, unit: 'fortnight' },
  monthly: { label: 'Monthly', perYear: 12, unit: 'month' },
}

const aud = (v) =>
  new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(Math.max(0, v || 0))
const audShort = (v) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}m` : `$${Math.round(v / 1000)}k`)

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

// Simulates the loan period by period so extra repayments can be shown accurately
function simulate({ principal, rate, years, perYear, payment, extra }) {
  const r = rate / 100 / perYear
  let balance = principal
  let interest = 0
  let periods = 0
  const yearly = [principal]
  const max = years * perYear + 1
  while (balance > 0.5 && periods < max * 2) {
    const i = balance * r
    interest += i
    balance = balance + i - (payment + extra)
    periods++
    if (periods % perYear === 0) yearly.push(Math.max(0, balance))
  }
  if (periods % perYear !== 0) yearly.push(0)
  return { interest, periods, yearly }
}

function Field({ id, label, value, display, min, max, step, onChange, suffix, prefix }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="field-label mb-0">
          {label}
        </label>
        <span className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">{display}</span>
      </div>
      <input
        aria-label={`${label} slider`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-brand-700"
      />
      <div className="relative mt-2">
        {prefix && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
          className={`field ${prefix ? 'pl-8' : ''} ${suffix ? 'pr-16' : ''}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-400">{suffix}</span>
        )}
      </div>
    </div>
  )
}

export default function Calculator() {
  const [amount, setAmount] = useState(600000)
  const [rate, setRate] = useState(6.0)
  const [years, setYears] = useState(30)
  const [freq, setFreq] = useState('monthly')
  const [type, setType] = useState('pi')
  const [extra, setExtra] = useState(0)

  const f = FREQ[freq]

  const result = useMemo(() => {
    const P = clamp(amount, 0, 20000000)
    const R = clamp(rate, 0.01, 25)
    const Y = clamp(Math.round(years), 1, 40)
    const n = Y * f.perYear
    const r = R / 100 / f.perYear

    if (!P) return null

    if (type === 'io') {
      const payment = P * r
      return { payment, totalInterest: payment * n, totalPaid: payment * n, chart: null, years: Y, io: true }
    }

    const payment = (P * r) / (1 - Math.pow(1 + r, -n))
    const base = simulate({ principal: P, rate: R, years: Y, perYear: f.perYear, payment, extra: 0 })
    const withExtra = extra > 0 ? simulate({ principal: P, rate: R, years: Y, perYear: f.perYear, payment, extra }) : null

    const chart = base.yearly.map((b, i) => ({
      year: i,
      standard: Math.round(b),
      extra: withExtra ? Math.round(withExtra.yearly[i] ?? 0) : undefined,
    }))

    return {
      payment,
      totalInterest: base.interest,
      totalPaid: P + base.interest,
      chart,
      years: Y,
      saved: withExtra ? base.interest - withExtra.interest : 0,
      timeSavedYears: withExtra ? (base.periods - withExtra.periods) / f.perYear : 0,
    }
  }, [amount, rate, years, f, type, extra])

  const timeSaved = result?.timeSavedYears
    ? `${Math.floor(result.timeSavedYears)} yrs ${Math.round((result.timeSavedYears % 1) * 12)} mths`
    : '0 yrs'

  return (
    <>
      <PageHero eyebrow="Repayment calculator" title="What will my repayments be?">
        Move the sliders and the numbers update instantly. Add an extra repayment to see how much interest and time you
        could save.
      </PageHero>

      <section className="section pt-10 sm:pt-14">
        <div className="wrap grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
          {/* Inputs */}
          <div className="panel space-y-7">
            {/* Live result that follows you down the form on phones */}
            <div className="sticky top-[calc(80px+env(safe-area-inset-top))] z-10 -mx-2 flex items-center justify-between rounded-2xl bg-brand-800 px-4 py-3 text-white shadow-lift lg:hidden">
              <span className="text-sm font-semibold text-brand-200">{f.label} repayment</span>
              <span className="text-xl font-extrabold">{aud((result?.payment || 0) + (type === 'pi' ? extra : 0))}</span>
            </div>
            <div>
              <p className="field-label">Repayment frequency</p>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Repayment frequency">
                {Object.entries(FREQ).map(([key, v]) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={freq === key}
                    onClick={() => setFreq(key)}
                    className={`chip justify-center px-2 ${freq === key ? 'chip-active' : ''}`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="field-label">Repayment type</p>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Repayment type">
                {[
                  ['pi', 'Principal and interest'],
                  ['io', 'Interest only'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={type === key}
                    onClick={() => setType(key)}
                    className={`chip justify-center px-2 text-[13px] sm:text-sm ${type === key ? 'chip-active' : ''}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <Field id="amount" label="Loan amount" value={amount} display={aud(amount)} min={50000} max={3000000} step={10000} onChange={setAmount} prefix="$" />
            <Field id="rate" label="Interest rate" value={rate} display={`${Number(rate).toFixed(2)}% p.a.`} min={2} max={12} step={0.05} onChange={setRate} suffix="% p.a." />
            <Field id="years" label="Loan term" value={years} display={`${years} years`} min={5} max={30} step={1} onChange={setYears} suffix="years" />
            {type === 'pi' && (
              <Field
                id="extra"
                label={`Extra per ${f.unit}`}
                value={extra}
                display={aud(extra)}
                min={0}
                max={2000}
                step={25}
                onChange={setExtra}
                prefix="$"
              />
            )}
          </div>

          {/* Results */}
          <div className="space-y-6">
            <div className="hero-bg relative overflow-hidden rounded-3xl p-6 text-white sm:p-8">
              <div className="dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
              <div className="relative">
                <p className="text-sm font-semibold text-brand-200">
                  Estimated {f.label.toLowerCase()} repayment{type === 'io' ? ' (interest only)' : ''}
                </p>
                <p className="mt-2 text-[2.75rem] font-extrabold leading-none tracking-tight sm:text-6xl" aria-live="polite">
                  {aud(result?.payment)}
                </p>
                {extra > 0 && type === 'pi' && (
                  <p className="mt-2 text-sm text-gold-300">
                    Plus {aud(extra)} extra = {aud((result?.payment || 0) + extra)} per {f.unit}
                  </p>
                )}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="flex items-center gap-2 text-xs font-semibold text-brand-200">
                      <TrendingDown className="h-4 w-4" /> Total interest
                    </p>
                    <p className="mt-1 text-lg font-extrabold sm:text-xl">{aud(result?.totalInterest)}</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="flex items-center gap-2 text-xs font-semibold text-brand-200">
                      <Wallet className="h-4 w-4" /> Total repaid
                    </p>
                    <p className="mt-1 text-lg font-extrabold sm:text-xl">{aud(result?.totalPaid)}</p>
                  </div>
                </div>
              </div>
            </div>

            {type === 'pi' && extra > 0 && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
                  <p className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                    <PiggyBank className="h-4 w-4" /> Interest saved
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-emerald-800 sm:text-2xl">{aud(result?.saved)}</p>
                </div>
                <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
                  <p className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                    <Timer className="h-4 w-4" /> Paid off sooner by
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-emerald-800 sm:text-2xl">{timeSaved}</p>
                </div>
              </div>
            )}

            {result?.chart && (
              <div className="panel">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-bold">Loan balance over time</p>
                  <div className="flex gap-4 text-xs font-semibold text-ink-500">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Standard
                    </span>
                    {extra > 0 && (
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-gold-500" /> With extra
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-4 h-56 sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.chart} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gStd" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#5F54B0" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#5F54B0" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gExtra" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#F5B300" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#F5B300" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#E6E4EF" vertical={false} />
                      <XAxis dataKey="year" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#8D8BA4' }} tickFormatter={(v) => `${v}y`} interval="preserveStartEnd" minTickGap={24} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#8D8BA4' }} tickFormatter={audShort} width={56} />
                      <Tooltip
                        formatter={(v, name) => [aud(v), name === 'standard' ? 'Standard' : 'With extra']}
                        labelFormatter={(l) => `Year ${l}`}
                        contentStyle={{ borderRadius: 12, border: '1px solid #E6E4EF', fontSize: 13 }}
                      />
                      <Area type="monotone" dataKey="standard" stroke="#5F54B0" strokeWidth={2.5} fill="url(#gStd)" />
                      {extra > 0 && <Area type="monotone" dataKey="extra" stroke="#F5B300" strokeWidth={2.5} fill="url(#gExtra)" />}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="flex gap-3 rounded-2xl border border-line bg-surface p-4 text-[13px] leading-relaxed text-ink-500">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
              <p>
                Estimates only, based on a constant rate for the whole term. They do not include fees, LMI or rate changes, and
                are not a quote or an offer of credit. Your actual repayments depend on the lender and product.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-surface">
        <div className="wrap">
          <SectionHeading eyebrow="Pay it off faster" title="Three simple ways to cut your interest bill" />
          <div className="mt-12 grid gap-4 sm:grid-cols-3 sm:gap-5">
            {[
              {
                icon: Repeat,
                title: 'Pay fortnightly',
                text: 'Paying half your monthly repayment every fortnight adds up to one extra month’s repayment each year.',
              },
              {
                icon: CalendarClock,
                title: 'Use an offset account',
                text: 'Every dollar in your offset reduces the balance you pay interest on, while staying available to spend.',
              },
              {
                icon: RefreshCw,
                title: 'Check your rate yearly',
                text: 'Lenders often save their best rates for new customers. A quick review can save thousands.',
              },
            ].map(({ icon: Icon, title, text }, i) => (
              <AnimatedSection key={title} delay={i * 0.06} className="panel">
                <span className="icon-badge">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="h-card mt-5">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{text}</p>
              </AnimatedSection>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/booking" className="btn-brand">
              Get a free rate comparison <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
