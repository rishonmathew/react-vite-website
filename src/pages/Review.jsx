import { useState } from 'react'
import { Star, Send, Heart } from 'lucide-react'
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

const emptyForm = { name: '', email: '', rating: 5, message: '' }
const ratingWords = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent']

export default function Review() {
  const [formData, setFormData] = useState(emptyForm)
  const [hover, setHover] = useState(0)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const problem = firstProblem([
      ['name', checkText(formData.name, 'name', { max: 80 })],
      ['email', formData.email.trim() ? checkEmail(formData.email) : ''],
      ['message', checkText(formData.message, 'review', { max: 2000 })],
    ])
    if (problem) {
      setStatus({ type: 'error', message: problem })
      return
    }
    setLoading(true)
    setStatus({ type: '', message: '' })
    try {
      const { error } = await supabase.from('testimonials').insert([{ ...formData, name: formData.name.trim(), email: formData.email.trim() || null, message: formData.message.trim() }])
      if (error) throw error
      setStatus({ type: 'success', message: 'Thank you! Your review will appear on the site once it has been checked.' })
      setFormData(emptyForm)
    } catch (error) {
      console.error('Review error:', error)
      setStatus({ type: 'error', message: submitErrorMessage(error, site.phone) })
    } finally {
      setLoading(false)
    }
  }

  const shown = hover || formData.rating

  return (
    <>
      <PageHero eyebrow="Reviews" title="How did we go?">
        Your feedback helps other buyers choose a broker with confidence, and helps us keep getting better.
      </PageHero>

      <section className="section pt-10 sm:pt-14">
        <div className="wrap max-w-2xl">
          <form onSubmit={handleSubmit} className="panel space-y-6">
            <fieldset className="text-center">
              <legend className="field-label mx-auto">Your rating *</legend>
              <div className="flex justify-center gap-1 sm:gap-2" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    aria-pressed={formData.rating === star}
                    onMouseEnter={() => setHover(star)}
                    onClick={() => setFormData((prev) => ({ ...prev, rating: star }))}
                    className="flex h-12 w-12 items-center justify-center rounded-xl transition hover:bg-gold-100 sm:h-14 sm:w-14"
                  >
                    <Star className={`h-8 w-8 sm:h-10 sm:w-10 ${star <= shown ? 'fill-gold-400 text-gold-400' : 'text-line'}`} />
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm font-bold text-ink-600">{ratingWords[shown]}</p>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="field-label">Name to show *</label>
                <input id="name" name="name" required autoComplete="name" value={formData.name} onChange={handleChange} className="field" placeholder="e.g. Sarah K." />
              </div>
              <div>
                <label htmlFor="email" className="field-label">Email (not shown)</label>
                <input id="email" type="email" name="email" autoComplete="email" inputMode="email" value={formData.email} onChange={handleChange} className="field" />
              </div>
            </div>

            <div>
              <label htmlFor="message" className="field-label">Your review *</label>
              <textarea id="message" name="message" required rows="5" value={formData.message} onChange={handleChange} className="field resize-y" placeholder="What did we help you with, and how was the experience?" />
            </div>

            <FormStatus status={status} />

            <button type="submit" disabled={loading} className="btn-gold w-full">
              {loading ? <><Spinner /> Sending…</> : <><Send className="h-5 w-5" /> Submit review</>}
            </button>
            <p className="flex items-center justify-center gap-2 text-xs text-ink-500">
              <Heart className="h-4 w-4 text-brand-500" /> Reviews are published after a quick check.
            </p>
          </form>
        </div>
      </section>
    </>
  )
}
