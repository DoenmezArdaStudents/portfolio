import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile } from '../content/profile'
import { CharReveal, ease, easeCine, markIntroDone } from './fx'

const LINES = ['> booting arda.portfolio', '> lade projekte … ok', '> kompiliere skills … ok', '> starte erlebnis']

/**
 * Cinematic Intro (ca. 1,8 s): Name baut sich Zeichen für Zeichen auf,
 * Zähler läuft auf 100, dann heben sich zwei Vorhänge versetzt nach oben.
 * Pro Browser-Sitzung nur einmal, mit Klick/Taste überspringbar,
 * entfällt bei „Bewegung reduzieren“.
 */
export function Intro() {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem('intro-seen')
    } catch {
      return true
    }
  })
  const [pct, setPct] = useState(0)

  // Hero-Sequenz freigeben, sobald der Vorhang fällt (oder gar kein Intro läuft)
  useEffect(() => {
    if (!show || reduce) markIntroDone()
  }, [show, reduce])

  useEffect(() => {
    if (!show) return
    if (reduce) {
      setShow(false)
      return
    }
    try {
      sessionStorage.setItem('intro-seen', '1')
    } catch {
      /* Speicher nicht verfügbar */
    }
    document.documentElement.style.overflow = 'hidden'
    const start = performance.now()
    let raf = 0
    let done: ReturnType<typeof setTimeout> | undefined
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1500)
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else done = setTimeout(() => setShow(false), 280)
    }
    raf = requestAnimationFrame(tick)
    const skip = () => setShow(false)
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(done)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
      document.documentElement.style.overflow = ''
    }
  }, [show, reduce])

  return (
    <AnimatePresence>
      {show && !reduce && (
        <motion.div key="intro" className="fixed inset-0 z-[200]" aria-hidden="true" exit={{ opacity: 1 }} transition={{ duration: 1.1 }}>
          {/* hinterer Vorhang in Akzentfarbe – folgt versetzt */}
          <motion.div
            className="absolute inset-0 bg-accent"
            initial={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.9, delay: 0.14, ease: easeCine }}
          />
          <motion.div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden bg-bg p-6 font-mono text-sm sm:p-10"
            initial={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.9, ease: easeCine }}
          >
            <div className="pointer-events-none absolute -bottom-1/3 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-[120px]" />
            <div className="relative flex items-start justify-between gap-6 text-subtle">
              <div className="space-y-1.5">
                {LINES.map((l, i) => (
                  <motion.p key={l} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.26, ease }}>
                    <span className={i === LINES.length - 1 ? 'text-accent' : ''}>{l}</span>
                  </motion.p>
                ))}
              </div>
              <p className="hidden text-right text-xs tracking-[0.16em] uppercase sm:block">
                Portfolio
                <br />
                {profile.school}
              </p>
            </div>

            <div className="relative">
              <div className="flex items-end justify-between gap-6">
                <p className="display-lg font-sans text-fg">
                  <CharReveal text={profile.name} delay={0.15} />
                </p>
                <span className="hidden font-sans text-7xl font-semibold tracking-[-0.06em] text-fg tabular-nums sm:block lg:text-9xl">
                  {String(pct).padStart(3, '0')}
                </span>
              </div>
              <div className="mt-6 h-px overflow-hidden bg-line">
                <div className="h-full origin-left bg-accent" style={{ transform: `scaleX(${pct / 100})` }} />
              </div>
              <div className="mt-3 flex justify-between text-xs text-subtle">
                <span>Klicken oder Taste drücken zum Überspringen</span>
                <span className="tabular-nums sm:hidden">{pct}%</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
