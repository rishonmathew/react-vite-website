import { Link } from 'react-router-dom'
import { Phone, CalendarCheck } from 'lucide-react'
import { site } from '../../data/site'

// Thumb-friendly call and book buttons that stay at the bottom of the screen on phones
export default function MobileCtaBar() {
  return (
    <div
      // Solid background and its own layer on purpose: in-app browsers (Instagram, Facebook)
      // leave blurred fixed bars stranded mid-screen while their toolbars slide in and out.
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white shadow-[0_-4px_16px_-8px_rgba(23,21,46,0.15)] md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)', transform: 'translate3d(0,0,0)', willChange: 'transform' }}
    >
      <div className="grid grid-cols-2 gap-2 px-3 py-2.5">
        <a href={site.phoneHref} className="btn-outline min-h-[46px] px-3 text-[15px]">
          <Phone className="h-[18px] w-[18px] text-brand-600" /> Call
        </a>
        <Link to="/booking" className="btn-gold min-h-[46px] px-3 text-[15px]">
          <CalendarCheck className="h-[18px] w-[18px]" /> Book free chat
        </Link>
      </div>
    </div>
  )
}
