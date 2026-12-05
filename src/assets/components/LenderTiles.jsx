import { Plus } from 'lucide-react'
import { lenders, heroLenders } from '../../data/lenders'

const sizes = {
  md: 'h-[52px] w-[96px] sm:h-[58px] sm:w-[108px] rounded-2xl',
  lg: 'h-[84px] w-full rounded-[20px]',
}

export function LenderTile({ lender, size = 'md' }) {
  if (lender.logo) {
    return (
      <div
        className={`flex items-center justify-center bg-white px-3 shadow-tile ring-1 ring-black/5 ${sizes[size]}`}
        title={lender.name}
      >
        <img
          src={lender.logo}
          alt={lender.name}
          className={`${size === 'lg' ? 'max-h-[46px]' : 'max-h-[30px] sm:max-h-[34px]'} max-w-full object-contain`}
          loading="lazy"
          decoding="async"
        />
      </div>
    )
  }

  // Fallback wordmark tile, scaled to the label length so long names never overflow
  const len = lender.label.length
  const text =
    size === 'lg'
      ? len <= 4 ? 'text-xl sm:text-2xl' : len <= 9 ? 'text-[15px] sm:text-base' : 'text-[12px] sm:text-sm'
      : len <= 4 ? 'text-[17px] sm:text-[19px]' : len <= 9 ? 'text-[13px] sm:text-sm' : 'text-[11px] sm:text-xs'
  return (
    <div
      className={`flex items-center justify-center px-2 text-center font-extrabold leading-[1.05] tracking-tight shadow-tile ring-1 ring-black/5 ${sizes[size]} ${text}`}
      style={{ backgroundColor: lender.bg, color: lender.fg }}
      title={lender.name}
    >
      {lender.label}
    </div>
  )
}

export function MoreTile({ size = 'md', label }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-0.5 border border-white/25 bg-white/10 font-bold text-white backdrop-blur ${sizes[size]}`}
      title="More lenders on our panel"
    >
      <Plus className="h-5 w-5" strokeWidth={2.25} />
      {label && <span className="text-[10px] font-semibold opacity-80">{label}</span>}
    </div>
  )
}

// Short strip for the hero
export function LenderStrip() {
  const row = heroLenders.map((n) => lenders.find((l) => l.name === n)).filter(Boolean)
  return (
    <ul className="flex flex-wrap gap-2.5" aria-label="Some of the lenders we compare">
      {row.map((l) => (
        <li key={l.name}>
          <LenderTile lender={l} />
        </li>
      ))}
      <li>
        <MoreTile label="more" />
      </li>
    </ul>
  )
}

// Full panel grid
export function LenderWall() {
  return (
    <ul className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5">
      {lenders.map((l) => (
        <li key={l.name}>
          <LenderTile lender={l} size="lg" />
        </li>
      ))}
      <li>
        <div className="flex h-[84px] w-full flex-col items-center justify-center rounded-[20px] border-2 border-dashed border-brand-200 bg-brand-50 text-center text-brand-700">
          <span className="text-lg font-extrabold leading-none">+ more</span>
          <span className="mt-1 text-[11px] font-semibold text-brand-500">banks and specialists</span>
        </div>
      </li>
    </ul>
  )
}
