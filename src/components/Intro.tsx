import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile } from '../content/profile'

const LINES = ['> booting arda.portfolio', '> lade projekte … ok', '> kompiliere skills … ok', '> starte erlebnis']

/**
 * Kurzes Boot-Intro (ca. 1,8 s). Wird pro Browser-Sitzung nur einmal gezeigt,
 * lässt sich mit Klick oder Taste überspringen und entfällt bei „Bewegung reduzieren“.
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
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1500)
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setTimeout(() => setShow(false), 250)
    }
    raf = requestAnimationFrame(tick)
    const skip = () => setShow(false)
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
      document.documentElement.style.overflow = ''
    }
  }, [show, reduce])

  return (
    <AnimatePresence>
      {show && !reduce && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[200] flex flex-col justify-between bg-bg p-6 font-mono text-sm sm:p-10"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden="true"
        >
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative space-y-1.5 text-muted">
            {LINES.map((l, i) => (
              <motion.p key={l} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.28 }}>
                <span className={i === LINES.length - 1 ? 'text-accent' : ''}>{l}</span>
              </motion.p>
            ))}
          </div>
          <div className="relative">
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="font-sans text-5xl font-semibold tracking-[-0.05em] text-fg sm:text-8xl"
            >
              {profile.name}
            </motion.p>
            <div className="mt-6 flex items-center gap-4">
              <div className="h-px flex-1 overflow-hidden bg-line">
                <div className="h-full bg-gradient-to-r from-accent to-violet" style={{ width: `${pct}%` }} />
              </div>
              <span className="w-12 text-right text-fg tabular-nums">{pct}%</span>
            </div>
            <p className="mt-3 text-xs text-subtle">Klicken oder Taste drücken zum Überspringen</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
