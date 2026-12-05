import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Eye, EyeOff, CalendarCheck, Inbox, Star } from 'lucide-react'
import supabase from '../assets/lib/supabaseClient'
import Spinner from '../assets/components/Spinner'
import { Logo } from '../assets/components/Navbar'
import { site } from '../data/site'

// Supabase's own messages are technical; say it plainly instead
function friendlyError(err) {
  const msg = (err?.message || '').toLowerCase()
  if (msg.includes('invalid login')) return 'That email and password don’t match. Check for typos and try again.'
  if (msg.includes('email not confirmed')) return 'This account hasn’t been activated yet. Ask your website manager to confirm it.'
  if (msg.includes('fetch') || msg.includes('network')) return 'Can’t reach the server. Check your internet connection and try again.'
  if (msg.includes('rate') || msg.includes('too many')) return 'Too many attempts. Wait a minute, then try again.'
  return 'Sign in didn’t work. Please try again.'
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `Staff login | ${site.name}`
    // Already signed in on this device: go straight to the dashboard
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate('/admin', { replace: true })
    })
  }, [navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) throw error
      if (data.session) navigate('/admin', { replace: true })
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: CalendarCheck, text: 'See today’s calls and confirm new bookings' },
    { icon: Inbox, text: 'Reply to enquiries from the contact form' },
    { icon: Star, text: 'Approve client reviews before they go on the site' },
  ]

  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1fr_1.1fr]">
      {/* Brand side (desktop only) */}
      <aside className="hero-bg relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <Link to="/" className="relative w-fit">
          <Logo light />
        </Link>
        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-300">Staff area</p>
          <h2 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight text-white">
            Everything your clients send you, in one place.
          </h2>
          <ul className="mt-8 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-brand-100">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <Icon className="h-[18px] w-[18px] text-gold-300" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-300">© {new Date().getFullYear()} {site.name}</p>
      </aside>

      {/* Form side */}
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="lg:hidden">
            <Logo />
          </Link>
          <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700">
            <ArrowLeft className="h-4 w-4" /> Back to website
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink">Welcome back</h1>
            <p className="mt-2 text-ink-500">Sign in to manage bookings, enquiries and reviews.</p>

            <form onSubmit={handleLogin} className="mt-8 space-y-5" noValidate={false}>
              <div>
                <label htmlFor="email" className="field-label">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field"
                  autoComplete="username"
                  inputMode="email"
                  autoFocus
                />
              </div>

              <div>
                <label htmlFor="password" className="field-label">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="field pr-12"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-ink-400 transition hover:text-brand-700"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-brand w-full">
                {loading ? (
                  <>
                    <Spinner className="h-5 w-5" /> Signing in
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <p className="mt-8 text-sm leading-relaxed text-ink-500">
              For {site.name} staff only. Forgotten your password? Contact your website manager to have it reset.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
