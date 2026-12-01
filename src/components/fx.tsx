/**
 * Effekt-Bausteine für die ganze Seite.
 * Alle Effekte respektieren „Bewegung reduzieren“ und laufen Maus-Effekte
 * nur auf Geräten mit echter Maus (pointer: fine).
 */
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

const ease = [0.22, 1, 0.36, 1] as const

export function useFinePointer() {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    const update = () => setFine(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return fine
}

/* ── Überschriften: Wort für Wort aus einer Maske ─────────────── */
export function WordReveal({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(' ')
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-top">
            <motion.span
              className="inline-block"
              initial={{ y: '110%', rotate: 6 }}
              whileInView={{ y: '0%', rotate: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.9, delay: delay + i * 0.06, ease }}
            >
              {w}
            </motion.span>
            {i < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </span>
  )
}

/* ── Text, der sich aus Zufallszeichen „entschlüsselt“ ─────────── */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]#$%&*+='
export function ScrambleText({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  const [out, setOut] = useState(reduce ? text : '')
  useEffect(() => {
    if (reduce) {
      setOut(text)
      return
    }
    let frame = 0
    let raf = 0
    const total = text.length * 2.2 + 12
    const start = performance.now() + delay * 1000
    const tick = (now: number) => {
      if (now < start) {
        raf = requestAnimationFrame(tick)
        return
      }
      frame++
      const revealed = Math.floor((frame / total) * text.length)
      setOut(
        text
          .split('')
          .map((c, i) => (i < revealed || c === ' ' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(''),
      )
      if (revealed < text.length) raf = requestAnimationFrame(tick)
      else setOut(text)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, delay, reduce])
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{out || ' '}</span>
    </span>
  )
}

/* ── Magnetischer Wrapper: Element folgt leicht der Maus ───────── */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 250, damping: 18, mass: 0.4 })
  const y = useSpring(0, { stiffness: 250, damping: 18, mass: 0.4 })
  const active = fine && !reduce
  return (
    <motion.div
      className={`inline-flex ${className}`}
      style={active ? { x, y } : undefined}
      onPointerMove={(e) => {
        if (!active) return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * strength)
        y.set((e.clientY - r.top - r.height / 2) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

/* ── 3D-Kippen + Lichtkegel unter der Maus ─────────────────────── */
export function TiltCard({ children, className = '', max = 8 }: { children: ReactNode; className?: string; max?: number }) {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const active = fine && !reduce
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 200, damping: 20 })
  const gx = useTransform(px, (v) => `${v * 100}%`)
  const gy = useTransform(py, (v) => `${v * 100}%`)
  const glow = useMotionTemplate`radial-gradient(520px circle at ${gx} ${gy}, rgb(109 155 255 / 0.16), transparent 45%)`
  const [hover, setHover] = useState(false)

  return (
    <motion.div
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={active ? { rotateX: rx, rotateY: ry, transformPerspective: 1100 } : undefined}
      onPointerMove={(e) => {
        if (!active) return
        const r = e.currentTarget.getBoundingClientRect()
        px.set((e.clientX - r.left) / r.width)
        py.set((e.clientY - r.top) / r.height)
      }}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => {
        setHover(false)
        px.set(0.5)
        py.set(0.5)
      }}
    >
      {children}
      {active && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
          style={{ background: glow, opacity: hover ? 1 : 0 }}
        />
      )}
    </motion.div>
  )
}

/* ── Fortschrittsbalken oben ───────────────────────────────────── */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-accent via-violet to-[#ff8bd8] shadow-[0_0_12px_rgb(155_140_255/0.9)]"
    />
  )
}

/* ── Cursor: Ring mit Verzögerung + Lichtschein auf der Seite ──── */
export function Cursor() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const rx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 })
  const ry = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 })
  const [mode, setMode] = useState<'idle' | 'link' | 'text'>('idle')
  const [down, setDown] = useState(false)
  const [visible, setVisible] = useState(false)
  const spot = useMotionTemplate`radial-gradient(600px circle at ${x}px ${y}px, rgb(109 155 255 / 0.07), transparent 40%)`

  useEffect(() => {
    if (!fine || reduce) return
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const t = e.target as HTMLElement | null
      if (t?.closest('a, button, [role="button"], summary, label')) setMode('link')
      else if (t?.closest('input, textarea')) setMode('text')
      else setMode('idle')
    }
    const leave = () => setVisible(false)
    const d = () => setDown(true)
    const u = () => setDown(false)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', d)
    window.addEventListener('pointerup', u)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', d)
      window.removeEventListener('pointerup', u)
    }
  }, [fine, reduce, x, y])

  if (!fine || reduce) return null

  const size = mode === 'link' ? 56 : mode === 'text' ? 4 : 30
  return (
    <>
      <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" style={{ background: spot }} />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[100] rounded-full border border-accent/70 mix-blend-difference"
        style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: size,
          height: mode === 'text' ? 26 : size,
          opacity: visible ? 1 : 0,
          scale: down ? 0.8 : 1,
          backgroundColor: mode === 'link' ? 'rgb(109 155 255 / 0.18)' : 'rgb(109 155 255 / 0)',
          borderRadius: mode === 'text' ? 2 : 999,
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      />
    </>
  )
}

/* ── Endlos-Laufband, Geschwindigkeit reagiert aufs Scrollen ───── */
export function Marquee({ words }: { words: string[] }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const base = useRef(0)
  const xPct = useMotionValue(0)
  const last = useRef<{ t: number; y: number } | null>(null)
  const boost = useRef(0)

  useEffect(() => {
    if (reduce) return
    let raf = 0
    const loop = (t: number) => {
      const y = scrollY.get()
      if (last.current) {
        const dt = Math.max(1, t - last.current.t)
        const v = (y - last.current.y) / dt // px pro ms
        boost.current += (Math.min(6, Math.abs(v) * 4) * Math.sign(v || 1) - boost.current) * 0.08
        base.current -= (0.012 + boost.current * 0.03) * (dt / 16)
        if (base.current <= -50) base.current += 50
        if (base.current > 0) base.current -= 50
        xPct.set(base.current)
      }
      last.current = { t, y }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduce, scrollY, xPct])

  const x = useMotionTemplate`${xPct}%`
  const row = (
    <div className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-6 text-4xl font-semibold tracking-[-0.04em] whitespace-nowrap sm:px-10 sm:text-6xl">{w}</span>
          <span className="text-2xl text-accent sm:text-4xl">✦</span>
        </span>
      ))}
    </div>
  )
  return (
    <div aria-hidden="true" className="relative -my-2 overflow-hidden border-y border-line bg-surface/60 py-6 sm:py-8 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <motion.div className="flex w-max" style={{ x }}>
        <span className="text-outline-strong flex">{row}</span>
        <span className="text-outline-strong flex">{row}</span>
      </motion.div>
    </div>
  )
}

/* ── Live-Uhr (Linz) ───────────────────────────────────────────── */
export function LocalClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const time = new Intl.DateTimeFormat('de-AT', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Europe/Vienna' }).format(now)
  return <span className="tabular-nums">{time}</span>
}
