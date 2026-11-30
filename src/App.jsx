import { useCallback, useEffect, useMemo, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import ScrollBar from './components/ScrollBar'
import ConsoleHUD from './components/ConsoleHUD'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Manifesto from './components/Manifesto'
import Section3D from './components/Section3D'
import Services from './components/Services'
import Catalog from './components/Catalog'
import Templates from './components/Templates'
import Process from './components/Process'
import RoiDashboard from './components/RoiDashboard'
import Results from './components/Results'
import Plans from './components/Plans'
import FinalCTA from './components/FinalCTA'
import Footer from './components/Footer'
import ProjectDetail from './components/ProjectDetail'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  )
  const alreadyLoaded = useMemo(() => sessionStorage.getItem('aethel-preloaded') === '1', [])
  const [loaded, setLoaded] = useState(alreadyLoaded)
  const [detail, setDetail] = useState(null) // índice do projeto aberto (ou null)
  // investimento mensal - estado compartilhado entre o diagnóstico (Process) e a calculadora de retorno (RoiDashboard)
  const [invest, setInvest] = useState(8000)
  // template escolhido na seção de templates (null = ideia própria); vai junto no briefing
  const [template, setTemplate] = useState(null)

  const pickTemplate = useCallback((name) => {
    setTemplate(name)
    // rola até o formulário pelo Lenis (mesmo caminho das âncoras internas)
    const target = document.getElementById('briefing')
    if (!target) return
    if (window.__lenis) window.__lenis.scrollTo(target, { offset: -64 })
    else target.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const handlePreloaderDone = useCallback(() => setLoaded(true), [])

  // Lenis + ScrollTrigger
  useEffect(() => {
    if (reducedMotion) return
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    window.__lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // âncoras internas passam pelo Lenis para não brigar com o smooth scroll
    const onAnchorClick = (e) => {
      const a = e.target?.closest?.('a[href^="#"]')
      if (!a) return
      const target = document.querySelector(a.getAttribute('href'))
      if (!target) return
      e.preventDefault()
      lenis.scrollTo(target, { offset: -64 })
    }
    document.addEventListener('click', onAnchorClick)

    return () => {
      document.removeEventListener('click', onAnchorClick)
      gsap.ticker.remove(tick)
      lenis.destroy()
      delete window.__lenis
    }
  }, [reducedMotion])

  // refresh após fontes e primeiro paint pós-preloader
  useEffect(() => {
    if (!loaded) return
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    const t = setTimeout(() => ScrollTrigger.refresh(), 600)
    return () => clearTimeout(t)
  }, [loaded])

  return (
    <>
      {!alreadyLoaded && !loaded && <Preloader onDone={handlePreloaderDone} />}

      <div className="noise-overlay" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <Cursor />
      {loaded && <ScrollBar />}
      {loaded && <ConsoleHUD />}
      <Navbar />

      <main>
        <Hero ready={loaded} reducedMotion={reducedMotion} />
        <Manifesto reducedMotion={reducedMotion} />
        <Section3D />
        <Services reducedMotion={reducedMotion} />
        <Catalog reducedMotion={reducedMotion} onOpenProject={setDetail} />
        <Templates onPick={pickTemplate} />
        <RoiDashboard
          invest={invest}
          setInvest={setInvest}
          template={template}
          onClearTemplate={() => setTemplate(null)}
        />
        <Process reducedMotion={reducedMotion} invest={invest} />
        <Results reducedMotion={reducedMotion} />
        <Plans />
        <FinalCTA reducedMotion={reducedMotion} />
      </main>

      <Footer />

      {detail !== null && (
        <ProjectDetail index={detail} onClose={() => setDetail(null)} onNav={setDetail} />
      )}
    </>
  )
}
