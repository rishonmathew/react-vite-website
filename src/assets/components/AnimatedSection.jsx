import { motion } from 'framer-motion'

// Gentle reveal on scroll. Content is visible by default for people who prefer reduced motion
// (handled by <MotionConfig reducedMotion="user"> in App).
const offsets = {
  up: { y: 24 },
  down: { y: -24 },
  left: { x: -24 },
  right: { x: 24 },
  fade: {},
}

export default function AnimatedSection({ children, className = '', delay = 0, direction = 'up', as = 'div' }) {
  const Tag = motion[as] || motion.div
  return (
    <Tag
      initial={{ opacity: 0, ...offsets[direction] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </Tag>
  )
}
