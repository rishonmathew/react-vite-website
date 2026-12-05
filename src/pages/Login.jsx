import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react'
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

  return (
    <div className="min-h-screen bg-surface">
      
      <main className="flex min-h-screen flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700">
            <ArrowLeft className="h-4 w-4" /> Back to website
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="panel w-full max-w-md">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink">Welcome back</h1>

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
              Forgotten your password? Contact your website manager.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
