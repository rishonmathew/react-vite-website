import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'

import Layout from './assets/components/Layout'
import ProtectedRoute from './assets/components/ProtectedRoute'
import ScrollToTop from './assets/components/ScrollToTop'
import Spinner from './assets/components/Spinner'
import { trackPageView } from './assets/lib/trackPageView'

import Home from './pages/Home'
const Services = lazy(() => import('./pages/Services'))
const Calculator = lazy(() => import('./pages/Calculator'))
const Booking = lazy(() => import('./pages/Booking'))
const Contact = lazy(() => import('./pages/Contact'))
const About = lazy(() => import('./pages/About'))
const Legal = lazy(() => import('./pages/Legal'))
const Review = lazy(() => import('./pages/Review'))
const NotFound = lazy(() => import('./pages/NotFound'))
// Staff-only pages are split out so visitors never download the dashboard code
const Admin = lazy(() => import('./pages/Admin'))
const Login = lazy(() => import('./pages/Login'))

const trackedPaths = new Set(['/', '/services', '/calculator', '/booking', '/contact', '/about', '/legal', '/review'])

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-brand-600">
      <Spinner className="h-8 w-8" />
    </div>
  )
}

export default function App() {
  const location = useLocation()

  useEffect(() => {
    // Count visits to the public pages only (not staff pages, bots or broken links)
    if (trackedPaths.has(location.pathname)) trackPageView(location.pathname)
  }, [location.pathname])

  const isAdmin = location.pathname.startsWith('/admin')
  const isLogin = location.pathname.startsWith('/login')

  const routes = (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/calculator" element={<Calculator />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/legal" element={<Legal />} />
        <Route path="/review" element={<Review />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )

  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      {isAdmin || isLogin ? routes : <Layout>{routes}</Layout>}
    </MotionConfig>
  )
}
