import { Link } from 'react-router-dom'
import { ArrowRight, Phone } from 'lucide-react'
import { site } from '../../data/site'

export default function CtaBand({
  title = 'Let’s find the loan that fits.',
  text = 'A free 15 minute chat is usually enough to tell you what you can borrow, which lenders suit you and what to do next.',
}) {
  return (
    <section className="section pt-0">
      <div className="wrap">
        <div className="hero-bg relative overflow-hidden rounded-[2rem] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="h-section text-white">{title}</h2>
            <p className="mt-4 text-base text-brand-100 sm:text-lg">{text}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/booking" className="btn-gold">
                Book a free chat <ArrowRight className="h-5 w-5" />
              </Link>
              <a href={site.phoneHref} className="btn-outline-light">
                <Phone className="h-5 w-5" /> {site.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
