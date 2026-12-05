import { CheckCircle2, AlertCircle } from 'lucide-react'

export default function FormStatus({ status }) {
  if (!status?.message) return null
  const ok = status.type === 'success'
  return (
    <div
      role={ok ? 'status' : 'alert'}
      className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
        ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /> : <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />}
      <p>{status.message}</p>
    </div>
  )
}
