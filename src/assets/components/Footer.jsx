import { Link } from 'react-router-dom'
import { Phone, Mail, Clock, MapPin, Facebook, Instagram, Linkedin } from 'lucide-react'
import { site } from '../../data/site'
import { services } from '../../data/services'
import { Logo } from './Navbar'

const socialIcons = { Facebook, Instagram, LinkedIn: Linkedin }

export default function Footer() {
  const year = new Date().getFullYear()

  const columns = [
    {
      title: 'Home loans',
      links: services.map((s) => ({ label: s.title, to: `/services#${s.id}` })),
    },
    {
      title: 'Company',
      links: [
        { label: 'About us', to: '/about' },
        { label: 'Repayment calculator', to: '/calculator' },
        { label: 'Book a consultation', to: '/booking' },
        { label: 'Contact', to: '/contact' },
        { label: 'Leave a review', to: '/review' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Credit Guide', to: '/legal#credit-guide' },
        { label: 'Privacy policy', to: '/legal#privacy' },
        { label: 'Complaints', to: '/legal#complaints' },
        { label: 'Disclaimer', to: '/legal#disclaimer' },
      ],
    },
  ]

  return (
    <footer className="bg-brand-950 text-brand-100 pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-0">
      <div className="wrap grid gap-12 py-14 sm:py-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <Link to="/" aria-label={`${site.name} home`} className="inline-block">
            <Logo light />
          </Link>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-brand-200">
            A Brisbane mortgage broker comparing home loans from {site.lenderCount} accredited lenders, so you get a loan that fits your life,
            not just the bank’s sales target.
          </p>
          <ul className="mt-6 space-y-3 text-[15px]">
            <li>
              <a href={site.phoneHref} className="flex items-center gap-3 hover:text-white">
                <Phone className="h-4 w-4 text-gold-400" /> {site.phone}
              </a>
            </li>
            <li>
              <a href={site.emailHref} className="flex items-center gap-3 break-all hover:text-white">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" /> {site.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-gold-400" /> {site.hours}
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-gold-400" /> {site.location}
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-white">{col.title}</h3>
              <ul className="mt-4 space-y-1">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="inline-block py-1.5 text-[15px] text-brand-200 hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-white">Follow us</h3>
            <div className="mt-4 flex gap-2">
              {site.socials.map((s) => {
                const Icon = socialIcons[s.label]
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-brand-100 transition hover:border-white/30 hover:text-white"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap space-y-4 py-8 text-[13px] leading-relaxed text-brand-300">
          <p>
            {site.legalName} (ABN {site.abn}) is a Credit Representative (CRN {site.creditRepNumber}) of {site.licenseeName}{' '}
            (ABN {site.licenseeAbn}), Australian Credit Licence {site.aclNumber}. {site.brokerFirstName}, our broker, is Credit
            Representative {site.brokerCreditRepNumber}.
          </p>
          <p>
            The information on this website is general in nature and does not take into account your objectives, financial
            situation or needs. Calculator results are estimates only. All loans are subject to lender approval, and lending
            criteria, fees and charges apply. We are a broker, not a lender.
          </p>
          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} {site.name}. All rights reserved.</p>
            <Link to="/login" className="text-brand-400 hover:text-white">
              Staff login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
