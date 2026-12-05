import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, AlertCircle, CheckCircle2 } from 'lucide-react'
import supabase from '../assets/lib/supabaseClient'

// Landing page for the link in a Supabase password reset email.
// The link signs the person in for this one purpose; here they choose a new password.
export default function ResetPassword() {
  const [ready, setReady] = useState(false)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    // The reset link's session can arrive a moment after the page loads
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) setReady(true)
    })
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true)
    })
    const t = setTimeout(() => setReady((r) => r || 'expired'), 4000)
    return () => {
      sub.subscription.unsubscribe()
      clearTimeout(t)
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Use at least 8 characters.')
    if (password !== confirm) return setError('The two passwords do not match.')
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) return setError(error.message || 'Could not update the password. Please try again.')
    setDone(true)
    setTimeout(() => navigate('/admin'), 1500)
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center py-16 px-5">
      <div className="card relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-light shadow-glow mb-4">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Set a new password</h1>
        </div>

        {done ? (
          <p className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-sm text-green-300 flex gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" /> Password updated. Taking you to the dashboard…
          </p>
        ) : ready === 'expired' ? (
          <div className="space-y-4 text-center">
            <p className="text-slate-300">This reset link has expired or was already used.</p>
            <Link to="/login" className="btn-primary w-full justify-center">Back to login to request a new one</Link>
          </div>
        ) : !ready ? (
          <p className="text-center text-slate-400">Checking your reset link…</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="label" htmlFor="new-password">New password</label>
              <input id="new-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
            </div>
            <div>
              <label className="label" htmlFor="confirm-password">Type it again</label>
              <input id="confirm-password" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input" />
            </div>
            {error && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-50">
              {loading ? 'Saving…' : 'Save new password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
