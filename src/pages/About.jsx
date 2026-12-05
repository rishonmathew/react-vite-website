import { Link } from 'react-router-dom'
import { ArrowRight, MessageCircle, Scale, Search, HeartHandshake, MapPin, Award } from 'lucide-react'
import PageHero from '../assets/components/PageHero'
import SectionHeading from '../assets/components/SectionHeading'
import AnimatedSection from '../assets/components/AnimatedSection'
import CtaBand from '../assets/components/CtaBand'
import { site } from '../data/site'

const values = [
  { icon: MessageCircle, title: 'Plain English', text: 'We explain rates, fees and fine print without the jargon, so you can make the call yourself.' },
  { icon: Search, title: 'The whole market', text: `We compare ${site.lenderCount} accredited lenders, not just the big names, to find the right fit for you.` },
  { icon: Scale, title: 'Your interests first', text: 'Brokers are bound by the Best Interests Duty. We take it seriously, and we show you our reasoning in writing.' },
  { icon: HeartHandshake, title: 'There after settlement', text: 'We check in every year and help when life changes, such as a new job, a baby or a renovation.' },
]

export default function About() {
  return (
    <>
      <PageHero eyebrow="About us" title="A local broker who picks up the phone">
        {site.name} is a Brisbane mortgage broking business built around one simple idea: the person you meet is the person
        who looks after your loan.
      </PageHero>

      <section className="section">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          {/* TODO: replace with a professional photo of the broker */}
          <AnimatedSection className="relative mx-auto w-full max-w-sm">
            <div className="hero-bg relative aspect-[4/5] overflow-hidden rounded-[2rem]">
              <div className="dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
              <div className="absolute inset-0 flex items-center justify-center">
                <img src="/logo.png" alt="" className="h-40 w-auto brightness-0 invert opacity-90" />
              </div>
            </div>
            <div className="absolute -bottom-5 left-1/2 flex w-[85%] -translate-x-1/2 items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-lift">
              <span className="icon-badge-gold"><MapPin className="h-5 w-5" /></span>
              <div>
                <p className="font-bold leading-tight">{site.brokerFirstName}</p>
                <p className="text-sm text-ink-500">Mortgage broker, {site.location}</p>
              </div>
            </div>
          </AnimatedSection>

          <div>
            <SectionHeading align="left" eyebrow="Our story" title="Why we do this" />
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink-600 sm:text-base">
              <p>
                Buying a home is the biggest financial decision most people make, yet many walk into their bank, take the first
                loan offered and never look at it again. That can cost tens of thousands of dollars over the life of a loan.
              </p>
              <p>
                We started {site.shortName} to give Brisbane families, first home buyers, investors and business owners a better
                way: one person who knows the market, does the comparing and the paperwork, and stays in your corner after the
                keys are handed over.
              </p>
              <p>
                You will always know how we are paid, why we recommend a loan, and what your options are. If the best move is to
                stay with your current lender, we will tell you.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-sm font-bold text-brand-700">
                <Award className="h-4 w-4" /> Credit Rep {site.brokerCreditRepNumber}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-sm font-bold text-brand-700">
                <MapPin className="h-4 w-4" /> {site.location}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-surface">
        <div className="wrap">
          <SectionHeading eyebrow="How we work" title="What you can expect from us" />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }, i) => (
              <AnimatedSection key={title} delay={i * 0.06} className="panel">
                <span className="icon-badge"><Icon className="h-6 w-6" /></span>
                <h3 className="h-card mt-5">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{text}</p>
              </AnimatedSection>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/services" className="link-arrow">
              See the loans we help with <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="bg-surface">
        <CtaBand />
      </div>
    </>
  )
}
