import { Link } from 'react-router-dom'
import { Home, Calculator } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap max-w-xl text-center">
        <p className="eyebrow">Page not found</p>
        <h1 className="h-page mt-3">That page has moved or never existed.</h1>
        <p className="lead mt-4">Try one of these instead.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn-brand"><Home className="h-5 w-5" /> Home</Link>
          <Link to="/calculator" className="btn-outline"><Calculator className="h-5 w-5" /> Repayment calculator</Link>
        </div>
      </div>
    </section>
  )
}
