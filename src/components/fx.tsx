/**
 * Effekt-Bausteine für die ganze Seite (Motion-Design-System).
 * Alle Effekte respektieren „Bewegung reduzieren“, Maus-Effekte laufen
 * nur auf Geräten mit echter Maus (pointer: fine). Animiert werden
 * ausschließlich transform, opacity und clip-path (GPU-freundlich).
 */
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { Fragment, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react'

/** Einheitliche Kurven: expo-out für Einblendungen, „cine“ für Vorhänge */
export const ease = [0.16, 1, 0.3, 1] as const
export const easeCine = [0.76, 0, 0.24, 1] as const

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

/* ── Intro-Status: Hero startet seine Sequenz erst, wenn das Intro fertig ist ── */
let introDone = false
export const markIntroDone = () => {
  introDone = true
  window.dispatchEvent(new Event('intro:done'))
}
export function useIntroDone() {
  const [done, setDone] = useState(introDone)
  useEffect(() => {
    if (introDone) {
      setDone(true)
      return
    }
    const on = () => setDone(true)
    window.addEventListener('intro:done', on)
    // Sicherheitsnetz: niemals länger als 4 s warten
    const t = setTimeout(on, 4000)
    return () => {
      window.removeEventListener('intro:done', on)
      clearTimeout(t)
    }
  }, [])
  return done
}

/* ── Überschriften: Wort für Wort aus einer Maske ─────────────── */
export function WordReveal({
  text,
  className = '',
  delay = 0,
  play,
  stagger = 0.055,
  accentLast = false,
}: {
  text: string
  className?: string
  delay?: number
  /** Gesetzt = startet beim Mount, sobald `play` true ist (statt beim Scrollen) */
  play?: boolean
  stagger?: number
  /** Letztes Wort als Serifen-Kursive in Akzentfarbe */
  accentLast?: boolean
}) {
  const words = text.split(' ')
  const onMount = play !== undefined
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={i}>
          <span className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-top">
            <motion.span
              className={`inline-block will-change-transform ${accentLast && i === words.length - 1 ? 'serif pr-[0.08em] text-accent' : ''}`}
              initial={{ y: '115%', rotate: 4 }}
              {...(onMount
                ? { animate: play ? { y: '0%', rotate: 0 } : undefined }
                : { whileInView: { y: '0%', rotate: 0 }, viewport: { once: true, margin: '-40px' } })}
              transition={{ duration: 1.05, delay: delay + i * stagger, ease }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
          </Fragment>
        ))}
      </span>
    </span>
  )
}

/* ── Zeichen für Zeichen (für große Wortmarken) ───────────────── */
export function CharReveal({ text, className = '', delay = 0, play = true }: { text: string; className?: string; delay?: number; play?: boolean }) {
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-block overflow-hidden pb-[0.08em] align-top">
        {text.split('').map((c, i) => (
          <motion.span
            key={i}
            className="inline-block will-change-transform"
            initial={{ y: '110%' }}
            animate={play ? { y: '0%' } : undefined}
            transition={{ duration: 1, delay: delay + i * 0.035, ease }}
          >
            {c === ' ' ? ' ' : c}
          </motion.span>
        ))}
      </span>
    </span>
  )
}

/* ── Text, der sich aus Zufallszeichen „entschlüsselt“ ─────────── */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]#$%&*+='
export function ScrambleText({ text, className = '', delay = 0, play = true }: { text: string; className?: string; delay?: number; play?: boolean }) {
  const reduce = useReducedMotion()
  const [out, setOut] = useState(reduce ? text : '')
  useEffect(() => {
    if (reduce) {
      setOut(text)
      return
    }
    if (!play) return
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
  }, [text, delay, reduce, play])
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{out || ' '}</span>
    </span>
  )
}

/* ── Magnetischer Wrapper: Element folgt leicht der Maus ───────── */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.45 })
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.45 })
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
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 180, damping: 20 })
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 180, damping: 20 })
  const gx = useTransform(px, (v) => `${v * 100}%`)
  const gy = useTransform(py, (v) => `${v * 100}%`)
  const glow = useMotionTemplate`radial-gradient(520px circle at ${gx} ${gy}, rgb(var(--accent-rgb) / 0.09), transparent 45%)`
  const [hover, setHover] = useState(false)

  return (
    <motion.div
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={active ? { rotateX: rx, rotateY: ry, transformPerspective: 1200 } : undefined}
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
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-500"
          style={{ background: glow, opacity: hover ? 1 : 0 }}
        />
      )}
    </motion.div>
  )
}

/** Setzt die Mausposition als CSS-Variablen (für .spotlight / .career-card). */
export const trackSpotlight = (e: RPointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/* ── Bild-Enthüllung: Vorhang öffnet sich beim Scrollen ─────────── */
export function ImageReveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={{ clipPath: 'inset(18% 10% 18% 10% round 28px)', opacity: 0.4 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 1.3, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

/* ── Parallax: Inhalt bewegt sich langsamer/schneller als die Seite ── */
export function Parallax({ children, className = '', speed = 0.15 }: { children: ReactNode; className?: string; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`${speed * 100}%`, `${-speed * 100}%`])
  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>
      {children}
    </motion.div>
  )
}

/* ── Fließtext, der sich beim Scrollen Wort für Wort „einschaltet“ ── */
function HighlightWord({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity }} className="inline">
      {word}{' '}
    </motion.span>
  )
}
export function ScrollHighlight({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const words = text.split(' ')
  if (reduce) return <p className={className}>{text}</p>
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <HighlightWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </span>
    </p>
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
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent shadow-[0_0_14px_rgb(var(--accent-rgb)/0.7)]"
    />
  )
}

/**
 * Cursor: kleiner Punkt + Ring. Über Links wächst der Ring,
 * Elemente mit `data-cursor="Text"` zeigen ein Label (z. B. „Ziehen“).
 * Der System-Cursor bleibt immer sichtbar.
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const rx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 })
  const ry = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 })
  const [mode, setMode] = useState<'idle' | 'link' | 'text' | 'label'>('idle')
  const [label, setLabel] = useState('')
  const [down, setDown] = useState(false)
  const [visible, setVisible] = useState(false)
  const spot = useMotionTemplate`radial-gradient(640px circle at ${x}px ${y}px, rgb(var(--accent-rgb) / 0.035), transparent 40%)`

  useEffect(() => {
    if (!fine || reduce) return
    let lastTarget: EventTarget | null = null
    const classify = (target: EventTarget | null) => {
      if (target === lastTarget) return
      lastTarget = target
      const t = target as HTMLElement | null
      const labelled = t?.closest<HTMLElement>('[data-cursor]')
      if (labelled) {
        setLabel(labelled.dataset.cursor ?? '')
        setMode('label')
      } else if (t?.closest('a, button, [role="button"], summary, label')) setMode('link')
      else if (t?.closest('input, textarea')) setMode('text')
      else setMode('idle')
    }
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      classify(e.target)
    }
    // Beim Scrollen wandert der Inhalt unter dem Cursor – Zustand neu bestimmen
    let scrollRaf = 0
    const onScroll = () => {
      cancelAnimationFrame(scrollRaf)
      scrollRaf = requestAnimationFrame(() => classify(document.elementFromPoint(x.get(), y.get())))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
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
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(scrollRaf)
    }
  }, [fine, reduce, x, y])

  if (!fine || reduce) return null

  const size = mode === 'label' ? 88 : mode === 'link' ? 52 : mode === 'text' ? 4 : 34
  return (
    <>
      <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" style={{ background: spot }} />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[100] grid place-items-center rounded-full border"
        style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: size,
          height: mode === 'text' ? 26 : size,
          opacity: visible ? 1 : 0,
          scale: down ? 0.85 : 1,
          backgroundColor: mode === 'label' ? 'rgb(212 255 79 / 1)' : mode === 'link' ? 'rgb(212 255 79 / 0.12)' : 'rgb(212 255 79 / 0)',
          borderColor: mode === 'label' ? 'rgb(212 255 79 / 0)' : 'rgb(243 241 236 / 0.45)',
          borderRadius: mode === 'text' ? 2 : 999,
        }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      >
        {mode === 'label' && (
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative font-mono text-[10px] font-medium tracking-[0.14em] text-bg uppercase"
          >
            {label}
          </motion.span>
        )}
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[101] size-1.5 rounded-full bg-accent"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: visible && mode !== 'label' ? 1 : 0 }}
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
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduce) return
    let raf = 0
    let visible = true
    const loop = (t: number) => {
      const y = scrollY.get()
      if (last.current) {
        const dt = Math.min(64, Math.max(1, t - last.current.t))
        const v = (y - last.current.y) / dt
        boost.current += (Math.min(6, Math.abs(v) * 4) * Math.sign(v || 1) - boost.current) * 0.08
        base.current -= (0.012 + boost.current * 0.03) * (dt / 16)
        if (base.current <= -50) base.current += 50
        if (base.current > 0) base.current -= 50
        xPct.set(base.current)
      }
      last.current = { t, y }
      if (visible) raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      last.current = null
      if (visible) raf = requestAnimationFrame(loop)
    })
    if (wrap.current) io.observe(wrap.current)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [reduce, scrollY, xPct])

  const x = useMotionTemplate`${xPct}%`
  const row = (
    <div className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={w} className="flex items-center">
          <span
            className={`px-6 text-5xl font-semibold tracking-[-0.05em] whitespace-nowrap sm:px-10 sm:text-7xl lg:text-8xl ${
              i % 2 ? 'text-outline-strong' : 'text-fg'
            }`}
          >
            {w}
          </span>
          <span className="serif text-3xl text-accent sm:text-5xl">✳</span>
        </span>
      ))}
    </div>
  )
  return (
    <div
      ref={wrap}
      aria-hidden="true"
      className="relative overflow-hidden border-y border-line py-7 sm:py-10 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]"
    >
      <motion.div className="flex w-max will-change-transform" style={{ x }}>
        {row}
        {row}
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
