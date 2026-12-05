import Navbar from './Navbar'
import Footer from './Footer'
import MobileCtaBar from './MobileCtaBar'

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen min-h-[100dvh] flex-col bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <MobileCtaBar />
    </div>
  )
}
