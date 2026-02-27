import { useEffect } from 'react'
import Stars from './components/Stars'
import Navbar from './components/Navbar'
import DeployWidget from './components/DeployWidget'
import FeaturesMarquee from './components/FeaturesMarquee'
import ComparisonSection from './components/ComparisonSection'
import Pricing from './components/Pricing'
import Footer from './components/Footer'
import './index.css'

export default function App() {
  // Fade-up on scroll
  useEffect(() => {
    const els = document.querySelectorAll('.fade-up')
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in') }),
      { threshold: 0.1 }
    )
    els.forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in')
      else io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#080810', position: 'relative' }}>
      <Stars />
      <Navbar />

      {/* ─ Hero ─ */}
      <section style={{ position: 'relative', zIndex: 10, padding: '80px 16px 60px', textAlign: 'center' }}>

        {/* Blue radial glow */}
        <div style={{
          position: 'absolute', top: -80, left: '50%', transform: 'translateX(-50%)',
          width: 800, height: 600, pointerEvents: 'none', zIndex: 0,
          background: 'radial-gradient(ellipse at 50% 30%, rgba(37,99,235,0.2) 0%, transparent 65%)',
        }}/>

        <div className="fade-up" style={{ position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 24,
            background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.22)',
            borderRadius: 999, padding: '6px 16px',
          }}>
            <span className="dot-pulse" style={{ width: 6, height: 6, borderRadius: '50%', background: '#60a5fa', display: 'inline-block' }}/>
            <span style={{ color: '#60a5fa', fontSize: 12, fontWeight: 500 }}>Limited cloud servers — only 11 left</span>
          </div>

          {/* Title */}
          <h1 style={{
            fontSize: 'clamp(2.8rem, 8vw, 5.5rem)', fontWeight: 800,
            lineHeight: 1.08, marginBottom: 20, letterSpacing: '-0.02em',
            background: 'linear-gradient(160deg,#ffffff 40%,#93c5fd 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            Deploy AgentFlow<br />under 1 minute
          </h1>

          {/* Subtitle */}
          <p style={{ color: '#6b7280', fontSize: 18, maxWidth: 500, margin: '0 auto 48px', lineHeight: 1.65 }}>
            Avoid all technical complexity and one-click deploy your own
            24/7 active AgentFlow instance under 1 minute.
          </p>
        </div>

        {/* Widget */}
        <div className="fade-up" style={{ position: 'relative', zIndex: 1 }}>
          <DeployWidget />
        </div>
      </section>

      <ComparisonSection />
      <FeaturesMarquee />
      <Pricing />
      <Footer />
    </div>
  )
}
