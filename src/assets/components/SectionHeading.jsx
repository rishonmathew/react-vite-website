export default function SectionHeading({ eyebrow, title, children, align = 'center', light = false, className = '' }) {
  const centered = align === 'center'
  return (
    <div className={`${centered ? 'mx-auto text-center' : ''} max-w-2xl ${className}`}>
      {eyebrow && <p className={light ? 'eyebrow-light' : 'eyebrow'}>{eyebrow}</p>}
      <h2 className={`h-section mt-3 ${light ? 'text-white' : ''}`}>{title}</h2>
      {children && (
        <p className={`mt-4 text-base sm:text-lg leading-relaxed ${light ? 'text-brand-100' : 'text-ink-600'}`}>
          {children}
        </p>
      )}
    </div>
  )
}
