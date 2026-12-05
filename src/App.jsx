import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'

import Layout from './assets/components/Layout'
import ProtectedRoute from './assets/components/ProtectedRoute'
import ScrollToTop from './assets/components/ScrollToTop'
import Spinner from './assets/components/Spinner'
import { trackPageView } from './assets/lib/trackPageView'
import supabase from './assets/lib/supabaseClient'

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
const ResetPassword = lazy(() => import('./pages/ResetPassword'))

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
    trackPageView(location.pathname)
  }, [location.pathname])

  // A password reset link can land on any page (e.g. the home page); send it to the reset form
  const navigate = useNavigate()
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') navigate('/reset-password', { replace: true })
    })
    return () => data.subscription.unsubscribe()
  }, [navigate])

  const isStaff = location.pathname.startsWith('/admin') || location.pathname.startsWith('/login') || location.pathname.startsWith('/reset-password')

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
        <Route path="/reset-password" element={<ResetPassword />} />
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
      {isStaff ? <div className="theme-dark min-h-screen">{routes}</div> : <Layout>{routes}</Layout>}
    </MotionConfig>
  )
}
