import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Faq({ items }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
      {items.map((item, i) => {
        const isOpen = open === i
        const id = `faq-${i}`
        return (
          <div key={item.q}>
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-base font-bold text-ink transition hover:bg-surface sm:px-7 sm:text-lg"
              >
                <span>{item.q}</span>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                  <ChevronDown className="h-5 w-5" />
                </span>
              </button>
            </h3>
            <div id={id} hidden={!isOpen} className="px-5 pb-6 text-[15px] leading-relaxed text-ink-600 sm:px-7 sm:text-base">
              {item.a}
            </div>
          </div>
        )
      })}
    </div>
  )
}
