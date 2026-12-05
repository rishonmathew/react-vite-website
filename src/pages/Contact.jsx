import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Phone, Mail, Clock, MapPin, Send, CalendarCheck, Calculator as CalcIcon, ArrowRight } from 'lucide-react'
import PageHero from '../assets/components/PageHero'
import FormStatus from '../assets/components/FormStatus'
import Spinner from '../assets/components/Spinner'
import supabase from '../assets/lib/supabaseClient'
import { site } from '../data/site'
import { checkEmail, checkText, submitErrorMessage } from '../assets/lib/validate'

// First problem in the form, as [field id, message]; focuses that field
function firstProblem(checks) {
  const hit = checks.find(([, msg]) => msg)
  if (hit) document.getElementById(hit[0])?.focus()
  return hit ? hit[1] : ''
}

const emptyForm = { name: '', email: '', message: '' }

export default function Contact() {
  const [formData, setFormData] = useState(emptyForm)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const problem = firstProblem([
      ['name', checkText(formData.name, 'name', { max: 120 })],
      ['email', checkEmail(formData.email)],
      ['message', checkText(formData.message, 'message', { max: 5000 })],
    ])
    if (problem) {
      setStatus({ type: 'error', message: problem })
      return
    }
    setLoading(true)
    setStatus({ type: '', message: '' })
    try {
      const { error } = await supabase.from('contacts').insert([{ name: formData.name.trim(), email: formData.email.trim(), message: formData.message.trim() }])
      if (error) throw error
      setStatus({ type: 'success', message: 'Thanks, your message is in. We reply to every enquiry within one business day.' })
      setFormData(emptyForm)
    } catch (error) {
      console.error('Contact error:', error)
      setStatus({ type: 'error', message: submitErrorMessage(error, site.phone) })
    } finally {
      setLoading(false)
    }
  }

  const details = [
    { icon: Phone, label: 'Call', value: site.phone, href: site.phoneHref, note: site.hoursShort },
    { icon: Mail, label: 'Email', value: site.email, href: site.emailHref, note: 'Reply within one business day' },
    { icon: MapPin, label: 'Based in', value: site.location, note: 'Helping clients across Australia' },
    { icon: Clock, label: 'Hours', value: site.hours },
  ]

  return (
    <>
      <PageHero eyebrow="Contact" title="Questions? Ask away.">
        Whether you are just starting to look or already have a contract in hand, send us a message or give us a call.
      </PageHero>

      <section className="section pt-10 sm:pt-14">
        <div className="wrap grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-8">
          <form onSubmit={handleSubmit} className="panel space-y-5">
            <h2 className="text-xl font-extrabold sm:text-2xl">Send us a message</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="field-label">Your name *</label>
                <input id="name" name="name" required autoComplete="name" value={formData.name} onChange={handleChange} className="field" />
              </div>
              <div>
                <label htmlFor="email" className="field-label">Email *</label>
                <input id="email" type="email" name="email" required autoComplete="email" inputMode="email" value={formData.email} onChange={handleChange} className="field" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label htmlFor="message" className="field-label">How can we help? *</label>
              <textarea id="message" name="message" required rows="6" value={formData.message} onChange={handleChange} className="field resize-y" placeholder="Tell us a bit about what you are planning." />
            </div>
            <FormStatus status={status} />
            <button type="submit" disabled={loading} className="btn-brand w-full sm:w-auto sm:px-10">
              {loading ? <><Spinner /> Sending…</> : <><Send className="h-5 w-5" /> Send message</>}
            </button>
          </form>

          <aside className="space-y-6">
            <ul className="panel space-y-5">
              {details.map(({ icon: Icon, label, value, href, note }) => (
                <li key={label} className="flex items-start gap-4">
                  <span className="icon-badge"><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink-400">{label}</p>
                    {href ? (
                      <a href={href} className="break-all text-[15px] font-bold hover:text-brand-600 sm:text-base">{value}</a>
                    ) : (
                      <p className="text-[15px] font-bold sm:text-base">{value}</p>
                    )}
                    {note && <p className="text-sm text-ink-500">{note}</p>}
                  </div>
                </li>
              ))}
            </ul>

            <div className="grid gap-3">
              <Link to="/booking" className="panel-hover flex items-center gap-4 p-5 sm:p-5">
                <span className="icon-badge-gold"><CalendarCheck className="h-5 w-5" /></span>
                <span className="flex-1">
                  <span className="block font-bold">Book a free chat</span>
                  <span className="block text-sm text-ink-500">Pick a time that suits you</span>
                </span>
                <ArrowRight className="h-5 w-5 text-ink-400" />
              </Link>
              <Link to="/calculator" className="panel-hover flex items-center gap-4 p-5 sm:p-5">
                <span className="icon-badge-gold"><CalcIcon className="h-5 w-5" /></span>
                <span className="flex-1">
                  <span className="block font-bold">Repayment calculator</span>
                  <span className="block text-sm text-ink-500">Estimate your repayments</span>
                </span>
                <ArrowRight className="h-5 w-5 text-ink-400" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
