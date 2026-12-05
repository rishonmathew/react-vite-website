import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ClipboardCheck, HeartPulse, Gauge, Calculator as CalcIcon } from 'lucide-react'
import AnimatedSection from '../assets/components/AnimatedSection'
import PageHero from '../assets/components/PageHero'
import SectionHeading from '../assets/components/SectionHeading'
import Faq from '../assets/components/Faq'
import CtaBand from '../assets/components/CtaBand'
import { services } from '../data/services'
import { faqs } from '../data/faqs'
import { site } from '../data/site'

const included = [
  {
    icon: ClipboardCheck,
    title: 'Pre-approval',
    text: 'Know your budget before you inspect, and bid at auction with confidence.',
  },
  {
    icon: Gauge,
    title: 'Yearly rate check',
    text: 'Each year we compare your rate to the market and ask your lender to sharpen it.',
  },
  {
    icon: HeartPulse,
    title: 'Protection referrals',
    text: 'Introductions to trusted specialists for home, income and life insurance.',
  },
]

export default function Services() {
  return (
    <>
      <PageHero
        eyebrow="Home loans"
        title="The right loan depends on your situation, not the bank’s"
        actions={
          <>
            <Link to="/booking" className="btn-gold">
              Book a free chat <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/calculator" className="btn-outline-light">
              <CalcIcon className="h-5 w-5" /> Calculate repayments
            </Link>
          </>
        }
      >
        Pick what you are planning below. Each one has different rules, different government help and a different set of
        lenders that do it best.
      </PageHero>

      {/* Jump chips */}
      <nav
        aria-label="Loan types"
        className="sticky top-[calc(72px+env(safe-area-inset-top))] z-30 border-b border-line bg-white/95 backdrop-blur lg:top-20"
      >
        <div className="wrap no-scrollbar flex gap-2 overflow-x-auto py-3 pr-8 lg:flex-wrap lg:justify-center lg:overflow-visible lg:pr-0">
          {services.map((s) => {
            const Icon = s.icon
            return (
              <a key={s.id} href={`#${s.id}`} className="chip shrink-0 whitespace-nowrap">
                <Icon className="h-4 w-4 text-brand-600" /> {s.navLabel || s.title}
              </a>
            )
          })}
        </div>
      </nav>

      <div className="section">
        <div className="wrap space-y-6 sm:space-y-8">
          {services.map((s, i) => {
            const Icon = s.icon
            return (
              <AnimatedSection
                key={s.id}
                as="article"
                className="scroll-mt-40 overflow-hidden rounded-[2rem] border border-line bg-white shadow-soft"
              >
                <div id={s.id} className="relative -top-40" aria-hidden="true" />
                <div className="grid lg:grid-cols-[1.1fr_1fr]">
                  <div className="p-6 sm:p-10">
                    <div className="flex items-center gap-4">
                      <span className="icon-badge h-14 w-14">
                        <Icon className="h-7 w-7" />
                      </span>
                      <span className="text-sm font-bold text-ink-400">0{i + 1}</span>
                    </div>
                    <h2 className="mt-6 text-[1.6rem] leading-tight sm:text-3xl">{s.title}</h2>
                    <p className="mt-4 text-[15px] leading-relaxed text-ink-600 sm:text-base">{s.intro}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {s.goodFor.map((g) => (
                        <span key={g} className="rounded-full bg-gold-100 px-3 py-1.5 text-xs font-bold text-ink-700">
                          {g}
                        </span>
                      ))}
                    </div>
                    <Link to={`/booking?topic=${s.id}`} className="link-arrow mt-8">
                      Talk about {s.title.toLowerCase()} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="border-t border-line bg-surface p-6 sm:p-10 lg:border-l lg:border-t-0">
                    <p className="text-sm font-bold uppercase tracking-[0.12em] text-ink-500">How we help</p>
                    <ul className="mt-5 space-y-4">
                      {s.points.map((p) => (
                        <li key={p} className="flex items-start gap-3 text-[15px] leading-relaxed sm:text-base">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </AnimatedSection>
            )
          })}
        </div>
      </div>

      <section className="section bg-surface">
        <div className="wrap">
          <SectionHeading eyebrow="Included for every client" title="More than the loan">
            Every client gets these at no extra cost, whatever type of loan you take out.
          </SectionHeading>
          <div className="mt-12 grid gap-4 sm:grid-cols-3 sm:gap-5">
            {included.map(({ icon: Icon, title, text }, i) => (
              <AnimatedSection key={title} delay={i * 0.06} className="panel">
                <span className="icon-badge-gold">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="h-card mt-5">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{text}</p>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap max-w-4xl">
          <SectionHeading eyebrow="Questions" title="Common questions about home loans" />
          <div className="mt-10">
            <Faq items={faqs.slice(2)} />
          </div>
        </div>
      </section>

      <CtaBand
        title="Not sure which one you are?"
        text={`Most people fit more than one. Call ${site.brokerFirstName} for a free chat and we will work out the best path together.`}
      />
    </>
  )
}
