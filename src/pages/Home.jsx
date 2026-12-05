import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  FileSearch,
  Handshake,
  KeyRound,
  Landmark,
  Phone,
  Quote,
  Scale,
  Star,
  Wallet,
  X,
  Check,
  Calculator as CalcIcon,
} from 'lucide-react'
import AnimatedSection from '../assets/components/AnimatedSection'
import SectionHeading from '../assets/components/SectionHeading'
import { LenderStrip, LenderWall } from '../assets/components/LenderTiles'
import Faq from '../assets/components/Faq'
import CtaBand from '../assets/components/CtaBand'
import supabase from '../assets/lib/supabaseClient'
import { site } from '../data/site'
import { services } from '../data/services'
import { faqs } from '../data/faqs'

const trustPoints = [
  { icon: Landmark, title: `${site.lenderCount} accredited lenders`, text: 'Big four, regional, customer-owned and specialist' },
  { icon: Wallet, title: '$0 to you', text: 'Lenders pay us for most home loans' },
  { icon: Scale, title: 'Best Interests Duty', text: 'We are legally required to put you first' },
  { icon: CalendarCheck, title: 'One-day reply', text: 'Every enquiry answered within a business day' },
]

const steps = [
  {
    icon: Phone,
    title: 'Free 15 minute chat',
    text: 'Tell us what you are planning. We tell you roughly what you can borrow and what you will need.',
  },
  {
    icon: FileSearch,
    title: 'We compare the market',
    text: 'We shortlist loans from our lender panel and explain the trade-offs in plain English.',
  },
  {
    icon: BadgeCheck,
    title: 'We handle the application',
    text: 'We prepare and lodge it, then chase the lender and keep you updated until approval.',
  },
  {
    icon: KeyRound,
    title: 'Settle and stay sharp',
    text: 'After settlement we check in every year to make sure your rate is still competitive.',
  },
]

const comparison = [
  ['Loans to choose from', 'Only its own', `${site.lenderCount} lenders`],
  ['Legally required to act in your best interests', false, true],
  ['Compares specialist lenders for self-employed', false, true],
  ['Does the paperwork and chases the lender', false, true],
  ['Reviews your rate after settlement', 'Rarely', 'Every year'],
  ['Cost to you for most home loans', '$0', '$0'],
]

function QuickEstimate() {
  const [amount, setAmount] = useState(600000)
  const rate = 6.0
  const weekly = useMemo(() => {
    const r = rate / 100 / 52
    const n = 30 * 52
    return (amount * r) / (1 - Math.pow(1 + r, -n))
  }, [amount])
  const fmt = (v) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(v)

  return (
    <div className="panel">
      <div className="flex items-center gap-3">
        <span className="icon-badge-gold">
          <CalcIcon className="h-6 w-6" />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink-500">Quick estimate</p>
          <p className="font-bold">Weekly repayments</p>
        </div>
      </div>
      <label htmlFor="qe-amount" className="mt-6 flex items-baseline justify-between text-sm font-semibold text-ink-600">
        Loan amount <span className="text-xl font-extrabold text-ink">{fmt(amount)}</span>
      </label>
      <input
        id="qe-amount"
        type="range"
        min="200000"
        max="2000000"
        step="10000"
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
        className="mt-3 w-full accent-brand-700"
      />
      <div className="mt-6 rounded-2xl bg-brand-50 p-5">
        <p className="text-sm font-semibold text-brand-700">Around</p>
        <p className="text-4xl font-extrabold tracking-tight text-brand-800">
          {fmt(weekly)}
          <span className="text-base font-bold text-brand-500"> /week</span>
        </p>
        <p className="mt-1 text-xs text-ink-500">At {rate.toFixed(2)}% p.a. over 30 years, principal and interest. Estimate only.</p>
      </div>
      <Link to="/calculator" className="link-arrow mt-5">
        Open the full calculator <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}

export default function Home() {
  const [testimonials, setTestimonials] = useState([])

  useEffect(() => {
    let active = true
    supabase
      .from('testimonials')
      // Only public columns: the reviewer's email is never sent to visitors
      .select('id, created_at, name, rating, message')
      .eq('approved', true)
      .order('created_at', { ascending: false })
      .limit(3)
      .then(({ data, error }) => {
        if (error) console.error('Error fetching testimonials:', error)
        if (active) setTestimonials(data || [])
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      {/* Hero */}
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="wrap relative grid items-center gap-12 pb-24 pt-10 sm:pb-28 sm:pt-16 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:pb-32 lg:pt-20">
          <div>
            <p className="eyebrow-light">
              <span className="h-2 w-2 rounded-full bg-gold-400" /> Brisbane mortgage broker
            </p>
            <h1 className="h-display mt-5 text-white">
              Home loans, <span className="text-gold-400">sorted.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-brand-100 sm:text-lg">
              We compare {site.lenderCount} accredited Australian lenders, find the loan that fits your life, and handle the paperwork from
              first chat to settlement. Free for most home loans.
            </p>

            <div className="mt-8">
              <LenderStrip />
              <p className="mt-3 text-sm text-brand-200">Including the big four, Macquarie, ING and specialist lenders.</p>
            </div>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/booking" className="btn-gold">
                Book a free chat <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/calculator" className="btn-outline-light">
                <CalcIcon className="h-5 w-5" /> Calculate repayments
              </Link>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="panel text-ink">
              <p className="eyebrow">Start here</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight">What are you planning?</p>
              <ul className="mt-5 space-y-2">
                {services.slice(0, 5).map((s) => {
                  const Icon = s.icon
                  return (
                    <li key={s.id}>
                      <Link
                        to={`/services#${s.id}`}
                        className="group flex items-center gap-4 rounded-2xl border border-line px-4 py-3 transition hover:border-brand-300 hover:bg-brand-50"
                      >
                        <span className="icon-badge h-10 w-10 rounded-xl">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="flex-1 font-semibold">{s.title}</span>
                        <ArrowRight className="h-4 w-4 text-ink-400 transition group-hover:translate-x-1 group-hover:text-brand-600" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Trust points, overlapping the hero */}
      <section className="relative z-10 -mt-14 sm:-mt-16">
        <div className="wrap">
          <ul className="grid gap-1 rounded-3xl border border-line bg-white p-3 shadow-lift sm:grid-cols-2 sm:gap-2 sm:p-4 lg:grid-cols-4">
            {trustPoints.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4 rounded-2xl p-3 sm:items-start sm:p-4">
                <span className="icon-badge h-11 w-11">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-extrabold leading-tight">{title}</p>
                  <p className="mt-1 text-sm leading-snug text-ink-500">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Loan types */}
      <section className="section">
        <div className="wrap">
          <SectionHeading eyebrow="How we help" title="Whatever you are planning, we have a lender for it">
            Every lender has a sweet spot. Our job is to match your situation to the lenders most likely to say yes, at the
            sharpest rate.
          </SectionHeading>
          <div className="mt-10 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {services.map((s, i) => {
              const Icon = s.icon
              return (
                <AnimatedSection key={s.id} delay={(i % 3) * 0.06}>
                  <Link
                    to={`/services#${s.id}`}
                    className="panel-hover group flex h-full items-start gap-4 p-5 sm:flex-col sm:gap-0 sm:p-8"
                  >
                    <span className="icon-badge">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div className="flex-1">
                      <h3 className="h-card sm:mt-5">{s.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-ink-600 sm:mt-2">{s.short}</p>
                    </div>
                    <span className="link-arrow mt-5 hidden text-[15px] sm:inline-flex">
                      Learn more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                    <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-ink-400 sm:hidden" />
                  </Link>
                </AnimatedSection>
              )
            })}
          </div>
        </div>
      </section>

      {/* Broker vs bank */}
      <section className="section bg-surface">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading align="left" eyebrow="Broker vs bank" title="Your bank works for the bank. We work for you.">
              Around three in four Australian home loans are now arranged through a broker. Here is why.
            </SectionHeading>
            <Link to="/booking" className="btn-brand mt-8">
              Talk to a broker <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          <AnimatedSection>
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
              <div className="grid grid-cols-[1.6fr_1fr_1fr] items-end gap-2 border-b border-line px-4 py-4 text-xs font-bold uppercase tracking-wider text-ink-500 sm:px-6 sm:text-sm">
                <span />
                <span className="text-center">Your bank</span>
                <span className="text-center text-brand-700">Asthi</span>
              </div>
              <ul>
                {comparison.map(([label, bank, us]) => (
                  <li
                    key={label}
                    className="grid grid-cols-[1.6fr_1fr_1fr] items-center gap-2 border-b border-line px-4 py-4 last:border-0 sm:px-6"
                  >
                    <span className="text-sm font-semibold leading-snug sm:text-[15px]">{label}</span>
                    <Cell value={bank} />
                    <Cell value={us} highlight />
                  </li>
                ))}
              </ul>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Lender panel */}
      <section className="section">
        <div className="wrap">
          <SectionHeading eyebrow="Our lender panel" title={`${site.lenderCount} accredited lenders. One conversation.`}>
            Instead of filling in forms at five different banks, you talk to us once. We compare the big four, other banks,
            customer-owned banks and specialist lenders for you.
          </SectionHeading>
          <AnimatedSection className="mt-12">
            <LenderWall />
          </AnimatedSection>
          <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-relaxed text-ink-400">
            Lenders shown are examples from our panel. Not every lender offers every product, and all loans are subject to the
            lender’s approval criteria.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="section hero-bg relative overflow-hidden text-white">
        <div className="dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="wrap relative">
          <SectionHeading light eyebrow="How it works" title="From first chat to the keys in your hand">
            Pre-approval usually takes a few days to two weeks, depending on the lender and how quickly your documents
            come in. We keep you posted at every step.
          </SectionHeading>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <AnimatedSection as="li" key={title} delay={i * 0.06} className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400 text-ink">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="text-4xl font-extrabold text-white/15">0{i + 1}</span>
                </div>
                <h3 className="h-card mt-5 text-white">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-brand-100">{text}</p>
              </AnimatedSection>
            ))}
          </ol>
        </div>
      </section>

      {/* Calculator teaser + about */}
      <section className="section">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading align="left" eyebrow="Local and personal" title={`You deal with ${site.brokerFirstName}, start to finish`}>
              No call centres and no handing you between departments. The broker you meet is the broker who lodges your loan,
              answers your calls and checks in after settlement.
            </SectionHeading>
            <ul className="mt-8 space-y-4">
              {[
                'Plain-English explanations, no jargon',
                'Phone or video meetings, with documents signed online',
                'Yearly rate check so you never drift onto a bad deal',
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-[15px] sm:text-base">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <Link to="/about" className="link-arrow mt-8">
              More about us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <AnimatedSection>
            <QuickEstimate />
          </AnimatedSection>
        </div>
      </section>

      {/* Reviews: only shown when there are approved reviews */}
      {testimonials.length > 0 && (
        <section className="section bg-surface">
          <div className="wrap">
            <SectionHeading eyebrow="Reviews" title="What our clients say" />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {testimonials.map((t, i) => (
                <AnimatedSection key={t.id} delay={i * 0.06} className="panel flex flex-col">
                  <Quote className="h-8 w-8 text-gold-400" />
                  <div className="mt-4 flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating || 5 }).map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-gold-400 text-gold-400" />
                    ))}
                  </div>
                  <p className="mt-4 flex-1 leading-relaxed text-ink-700">“{t.message}”</p>
                  <p className="mt-6 font-bold">{t.name}</p>
                </AnimatedSection>
              ))}
            </div>
            <p className="mt-10 text-center">
              <Link to="/review" className="link-arrow">
                Worked with us? Leave a review <ArrowRight className="h-4 w-4" />
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className={`section ${testimonials.length > 0 ? '' : 'bg-surface'}`}>
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <SectionHeading align="left" eyebrow="Questions" title="Good questions to ask a broker">
              Straight answers to what people ask us most.
            </SectionHeading>
            <div className="mt-8 hidden space-y-3 lg:block">
              <a href={site.phoneHref} className="flex items-center gap-3 font-bold hover:text-brand-600">
                <span className="icon-badge h-11 w-11"><Phone className="h-5 w-5" /></span> {site.phone}
              </a>
              <Link to="/contact" className="flex items-center gap-3 font-bold hover:text-brand-600">
                <span className="icon-badge h-11 w-11"><Handshake className="h-5 w-5" /></span> Ask us anything
              </Link>
            </div>
          </div>
          <Faq items={faqs.slice(0, 6)} />
        </div>
      </section>

      <div className={testimonials.length > 0 ? '' : 'bg-surface'}>
        <CtaBand />
      </div>
    </>
  )
}

function Cell({ value, highlight = false }) {
  if (value === true)
    return (
      <span className="flex justify-center">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
      </span>
    )
  if (value === false)
    return (
      <span className="flex justify-center">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-red-500">
          <X className="h-4 w-4" strokeWidth={3} />
        </span>
      </span>
    )
  return (
    <span className={`text-center text-sm font-bold sm:text-[15px] ${highlight ? 'text-brand-700' : 'text-ink-500'}`}>{value}</span>
  )
}
