import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Scroll to the top on page change, or to #section when the link has a hash
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      // Lazy-loaded pages may not have rendered yet, so keep looking for up to 3 seconds
      let tries = 0
      let t
      const find = () => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        else if (tries++ < 30) t = setTimeout(find, 100)
      }
      t = setTimeout(find, 60)
      return () => clearTimeout(t)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}
