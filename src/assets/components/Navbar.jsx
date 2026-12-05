import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Phone, Mail, ArrowRight, Star } from 'lucide-react'
import { site } from '../../data/site'

const navLinks = [
  { to: '/services', label: 'Home loans' },
  { to: '/calculator', label: 'Calculator' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <img
        src="/logo-mark.png"
        alt=""
        width="38"
        height="40"
        className={`h-9 w-auto sm:h-10 ${light ? 'brightness-0 invert' : ''}`}
      />
      <span className={`leading-none ${light ? 'text-white' : 'text-ink'}`}>
        <span className="block text-[17px] font-extrabold tracking-tight sm:text-lg">Asthi</span>
        <span className={`block text-[11px] font-semibold uppercase tracking-[0.16em] ${light ? 'text-brand-200' : 'text-ink-500'}`}>
          Mortgage Group
        </span>
      </span>
    </span>
  )
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => setIsOpen(false), [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock page scroll behind the open mobile menu
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => (document.body.style.overflow = '')
  }, [isOpen])

  return (
    <>
    <header
      className={`sticky top-0 z-50 border-b bg-white/90 backdrop-blur-xl transition-shadow supports-[backdrop-filter]:bg-white/80 ${
        scrolled ? 'border-line shadow-soft' : 'border-transparent'
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="wrap flex h-[72px] items-center justify-between gap-4 lg:h-20">
        <Link to="/" aria-label={`${site.name} home`} className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-[15px] font-semibold transition-colors ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:text-ink'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a href={site.phoneHref} className="flex items-center gap-2 px-2 text-[15px] font-bold text-ink hover:text-brand-600">
            <Phone className="h-4 w-4 text-brand-600" />
            {site.phone}
          </a>
          <Link to="/booking" className="btn-brand min-h-[44px] px-5">
            Book a free chat
          </Link>
        </div>

        <button
          onClick={() => setIsOpen((v) => !v)}
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-surface lg:hidden"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          type="button"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

    </header>
      {/* Mobile menu. Kept outside the header: the header's blur effect would otherwise trap
          this fixed panel inside the header's own 72px box, so it showed nothing. */}
      {isOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[calc(72px+env(safe-area-inset-top))] z-50 overflow-y-auto overscroll-contain border-t border-line bg-white lg:hidden">
          <nav className="wrap flex flex-col gap-1 py-4" aria-label="Mobile">
            {[{ to: '/', label: 'Home' }, ...navLinks, { to: '/booking', label: 'Book a consultation' }, { to: '/review', label: 'Leave a review' }].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                className={({ isActive }) =>
                  `flex min-h-[52px] items-center justify-between rounded-2xl px-4 text-lg font-bold ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-surface'
                  }`
                }
              >
                {link.label}
                <ArrowRight className="h-5 w-5 opacity-40" />
              </NavLink>
            ))}
          </nav>
          <div className="wrap space-y-3 border-t border-line py-6" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}>
            <a href={site.phoneHref} className="btn-brand w-full">
              <Phone className="h-5 w-5" /> Call {site.phone}
            </a>
            <a href={site.emailHref} className="btn-outline w-full">
              <Mail className="h-5 w-5" /> Email us
            </a>
            <p className="flex items-center justify-center gap-2 pt-2 text-sm text-ink-500">
              <Star className="h-4 w-4 text-gold-500" /> {site.hours}
            </p>
          </div>
        </div>
      )}
    </>
  )
}
