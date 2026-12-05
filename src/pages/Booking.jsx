import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Clock, Phone, Mail, CheckCircle2, CalendarCheck, ShieldCheck } from 'lucide-react'
import PageHero from '../assets/components/PageHero'
import FormStatus from '../assets/components/FormStatus'
import Spinner from '../assets/components/Spinner'
import DatePicker from '../assets/components/DatePicker'
import supabase from '../assets/lib/supabaseClient'
import { site } from '../data/site'
import { checkPhone, checkEmail, checkText, submitErrorMessage } from '../assets/lib/validate'

// First problem in the form, as [field id, message]; focuses that field
function firstProblem(checks) {
  const hit = checks.find(([, msg]) => msg)
  if (hit) document.getElementById(hit[0])?.focus()
  return hit ? hit[1] : ''
}

const emptyForm = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  preferred_day: '',
  preferred_time: '',
  topic: '',
  notify_sms: false,
  marketing_opt_in: false,
}

// Topic chips. `id` matches the service ids, so a link like /booking?topic=refinancing
// arrives with the right chip already picked.
const topics = [
  { id: 'first-home-buyers', label: 'Buying my first home' },
  { id: 'refinancing', label: 'Refinancing' },
  { id: 'investment-loans', label: 'Investment property' },
  { id: 'self-employed', label: 'Self-employed loan' },
  { id: 'family-guarantee', label: 'Family guarantee' },
  { id: 'debt-consolidation', label: 'Debt consolidation' },
  { id: 'not-sure', label: 'Not sure yet' },
]

// Call slots inside business hours (Brisbane time). Stored as a Postgres `time`.
const timeSlots = [
  { value: '09:00', label: '9:00' },
  { value: '10:00', label: '10:00' },
  { value: '11:00', label: '11:00' },
  { value: '12:00', label: '12:00' },
  { value: '13:00', label: '1:00' },
  { value: '14:00', label: '2:00' },
  { value: '15:00', label: '3:00' },
  { value: '16:00', label: '4:00' },
]

// Today's date in Brisbane, whatever the visitor's own time zone is
function brisbaneToday() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Brisbane', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  return new Date(`${parts}T00:00:00`)
}

const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// The next few business days, starting tomorrow, as one-tap choices
function nextBusinessDays(count = 6) {
  const days = []
  const d = brisbaneToday()
  while (days.length < count) {
    d.setDate(d.getDate() + 1)
    const dow = d.getDay()
    if (dow !== 0 && dow !== 6) {
      days.push({
        value: isoDate(d),
        weekday: d.toLocaleDateString('en-AU', { weekday: 'short' }),
        date: d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }),
      })
    }
  }
  return days
}

export default function Booking() {
  const [searchParams] = useSearchParams()
  const [formData, setFormData] = useState(emptyForm)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [days] = useState(() => nextBusinessDays())
  const [otherDay, setOtherDay] = useState(false)
  // Bookings open up to three months ahead
  const [maxDay] = useState(() => {
    const d = brisbaneToday()
    d.setMonth(d.getMonth() + 3)
    return isoDate(d)
  })
  const statusRef = useRef(null)

  const presetTopic = topics.find((t) => t.id === searchParams.get('topic'))
  const [picked, setPicked] = useState(() => (presetTopic ? [presetTopic.label] : []))

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }
  const setField = (name, value) => setFormData((prev) => ({ ...prev, [name]: value }))
  const toggleTopic = (t) => setPicked((prev) => (prev.includes(t) ? prev.filter((c) => c !== t) : [...prev, t]))

  const showStatus = (next) => {
    setStatus(next)
    // Bring the message into view, mainly for phones where the button sits below the fold
    requestAnimationFrame(() => statusRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.preferred_day || !formData.preferred_time) {
      showStatus({ type: 'error', message: 'Please pick a day and a time for your call.' })
      return
    }
    const problem = firstProblem([
      ['first_name', checkText(formData.first_name, 'first name', { max: 100 })],
      ['last_name', checkText(formData.last_name, 'last name', { max: 100 })],
      ['email', checkEmail(formData.email)],
      ['phone', checkPhone(formData.phone)],
      ['topic', checkText(formData.topic, 'note', { min: 0, max: 1800 })],
    ])
    if (problem) {
      showStatus({ type: 'error', message: problem })
      return
    }
    setLoading(true)
    setStatus({ type: '', message: '' })
    try {
      // Chosen topic chips go on the first line of the topic, followed by anything typed
      const topic = [picked.join(', ') || 'Not sure yet', formData.topic.trim()].filter(Boolean).join('\n')
      const { error } = await supabase.from('bookings').insert([{
        ...formData,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        topic,
      }])
      if (error) throw error
      showStatus({
        type: 'success',
        message: `Thanks ${formData.first_name}, your request is in. We will confirm your call within one business day.`,
      })
      setFormData(emptyForm)
      setPicked([])
      setOtherDay(false)
    } catch (error) {
      console.error('Booking error:', error)
      showStatus({ type: 'error', message: submitErrorMessage(error, site.phone) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageHero eyebrow="Free consultation" title="Book a free 15 minute chat">
        No cost and no obligation. Pick a day and time, and we will call you to talk through your plans, what you can
        borrow and the best next step.
      </PageHero>

      <section className="section pt-10 sm:pt-14">
        <div className="wrap grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:gap-8">
          <form onSubmit={handleSubmit} className="panel space-y-6" noValidate={false}>
            <div>
              <h2 className="text-xl font-extrabold sm:text-2xl">1. Pick a time</h2>
              <p className="mt-1 text-sm text-ink-500">Takes about a minute. Fields marked * are required.</p>
            </div>

            <fieldset>
              <legend className="field-label">When suits you for a call? *</legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {days.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => {
                      setOtherDay(false)
                      setField('preferred_day', d.value)
                    }}
                    aria-pressed={!otherDay && formData.preferred_day === d.value}
                    className={`chip flex-col justify-center gap-0 rounded-2xl px-2 py-2 leading-tight ${!otherDay && formData.preferred_day === d.value ? 'chip-active' : ''}`}
                  >
                    <span className="text-xs font-semibold opacity-75">{d.weekday}</span>
                    <span>{d.date}</span>
                  </button>
                ))}
              </div>
              {otherDay ? (
                <div className="mt-3">
                  <label htmlFor="preferred_day" className="sr-only">Another day</label>
                  <DatePicker
                    id="preferred_day"
                    value={formData.preferred_day}
                    onChange={(v) => setField('preferred_day', v)}
                    min={days[0].value}
                    max={maxDay}
                    defaultOpen
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOtherDay(true)
                    setField('preferred_day', '')
                  }}
                  className="mt-2 text-sm font-semibold text-brand-700 underline underline-offset-2"
                >
                  Pick a later date
                </button>
              )}

              <p className="mt-4 mb-2 text-sm font-semibold text-ink-600">Time (Brisbane time)</p>
              <div className="grid grid-cols-4 gap-2">
                {timeSlots.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setField('preferred_time', t.value)}
                    aria-pressed={formData.preferred_time === t.value}
                    className={`chip justify-center ${formData.preferred_time === t.value ? 'chip-active' : ''}`}
                  >
                    {t.label}
                    <span className="sr-only">{Number(t.value.slice(0, 2)) < 12 ? ' am' : ' pm'}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <h2 className="border-t border-line pt-6 text-xl font-extrabold sm:text-2xl">2. Your details</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="first_name" className="field-label">First name *</label>
                <input id="first_name" name="first_name" required autoComplete="given-name" value={formData.first_name} onChange={handleChange} className="field" />
              </div>
              <div>
                <label htmlFor="last_name" className="field-label">Last name *</label>
                <input id="last_name" name="last_name" required autoComplete="family-name" value={formData.last_name} onChange={handleChange} className="field" />
              </div>
              <div>
                <label htmlFor="email" className="field-label">Email *</label>
                <input id="email" type="email" name="email" required autoComplete="email" inputMode="email" value={formData.email} onChange={handleChange} className="field" placeholder="you@example.com" />
              </div>
              <div>
                <label htmlFor="phone" className="field-label">Mobile *</label>
                <input id="phone" type="tel" name="phone" required autoComplete="tel" inputMode="tel" value={formData.phone} onChange={handleChange} className="field" placeholder="04xx xxx xxx" />
              </div>
            </div>

            <fieldset>
              <legend className="field-label">What would you like to talk about?</legend>
              <div className="flex flex-wrap gap-2">
                {topics.map(({ id, label }) => (
                  <button key={id} type="button" onClick={() => toggleTopic(label)} aria-pressed={picked.includes(label)} className={`chip ${picked.includes(label) ? 'chip-active' : ''}`}>
                    {label}
                  </button>
                ))}
              </div>
              <label htmlFor="topic" className="sr-only">Details</label>
              <textarea
                id="topic"
                name="topic"
                rows="3"
                value={formData.topic}
                onChange={handleChange}
                className="field mt-3 resize-y"
                placeholder="Optional: anything else we should know, like your timeframe or suburb."
              />
            </fieldset>

            <div className="space-y-3 rounded-2xl bg-surface p-4">
              <label className="flex cursor-pointer items-start gap-3 text-[15px]">
                <input type="checkbox" name="notify_sms" checked={formData.notify_sms} onChange={handleChange} className="check" />
                <span>Send me a text reminder before the call</span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 text-[15px]">
                <input type="checkbox" name="marketing_opt_in" checked={formData.marketing_opt_in} onChange={handleChange} className="check" />
                <span>Send me occasional rate updates and tips. You can unsubscribe at any time.</span>
              </label>
            </div>

            <div ref={statusRef}>
              <FormStatus status={status} />
            </div>

            <button type="submit" disabled={loading} className="btn-gold w-full sm:w-auto sm:px-10">
              {loading ? <><Spinner /> Sending…</> : <><CalendarCheck className="h-5 w-5" /> Request my free chat</>}
            </button>
            <p className="text-xs leading-relaxed text-ink-500">
              We use your details only to arrange your consultation. See our <Link to="/legal#privacy" className="font-semibold text-brand-700 underline">privacy policy</Link>.
            </p>
          </form>

          <aside className="space-y-6">
            <div className="panel">
              <h2 className="text-lg font-extrabold">What happens on the call</h2>
              <ul className="mt-5 space-y-4">
                {[
                  'We ask about your income, savings and plans. No documents needed yet.',
                  'You get a rough idea of your borrowing power and likely deposit.',
                  'We explain which grants or schemes you may qualify for.',
                  'You leave with clear next steps, with no pressure to proceed.',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 text-[15px] leading-relaxed">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel">
              <h2 className="text-lg font-extrabold">Prefer to talk now?</h2>
              <ul className="mt-5 space-y-4 text-[15px]">
                <li>
                  <a href={site.phoneHref} className="flex items-center gap-3 font-bold hover:text-brand-600">
                    <span className="icon-badge h-11 w-11"><Phone className="h-5 w-5" /></span> {site.phone}
                  </a>
                </li>
                <li>
                  <a href={site.emailHref} className="flex items-center gap-3 break-all font-bold hover:text-brand-600">
                    <span className="icon-badge h-11 w-11"><Mail className="h-5 w-5" /></span> {site.email}
                  </a>
                </li>
                <li className="flex items-center gap-3 text-ink-600">
                  <span className="icon-badge h-11 w-11"><Clock className="h-5 w-5" /></span> {site.hours}
                </li>
              </ul>
            </div>

            <div className="flex items-start gap-3 rounded-3xl bg-gold-100 p-5 text-[15px] leading-relaxed text-ink-700">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
              <p>A consultation does not affect your credit score. We only run a credit check with your permission when you apply.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
