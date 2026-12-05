export default function PageHero({ eyebrow, title, children, actions, aside }) {
  return (
    <section className="hero-bg relative overflow-hidden text-white">
      <div className="dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="wrap relative pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className={aside ? 'grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14' : ''}>
          <div className="max-w-2xl">
            {eyebrow && <p className="eyebrow-light">{eyebrow}</p>}
            <h1 className="h-page mt-4 text-white">{title}</h1>
            {children && <p className="mt-5 text-base leading-relaxed text-brand-100 sm:text-lg">{children}</p>}
            {actions && <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>}
          </div>
          {aside}
        </div>
      </div>
    </section>
  )
}
