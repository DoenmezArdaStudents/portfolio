import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { hero, profile } from '../content/profile'
import { NetworkCanvas } from './NetworkCanvas'
import { Button, SwapArrow, T } from './ui'
import { LocalClock, ScrambleText, TiltCard, ease, useFinePointer, useIntroDone } from './fx'

/* Code-Zeilen der Hero-Visualisierung: [Text, Farbklasse][] pro Zeile */
type Tok = [string, string]
const code: Tok[][] = [
  [['const ', 'text-violet'], ['arda', 'text-fg'], [' = {', 'text-subtle']],
  [['  schule', 'text-[#9db1ff]'], [': ', 'text-subtle'], ["'HTL Leonding'", 'text-[#a5e3b5]'], [',', 'text-subtle']],
  [['  fachrichtung', 'text-[#9db1ff]'], [': ', 'text-subtle'], ["'Informatik'", 'text-[#a5e3b5]'], [',', 'text-subtle']],
  [['  neugierig', 'text-[#9db1ff]'], [': ', 'text-subtle'], ['true', 'text-[#f5b38a]'], [',', 'text-subtle']],
  [['  ziel', 'text-[#9db1ff]'], [': ', 'text-subtle'], ["'echter Mehrwert'", 'text-[#a5e3b5]'], [',', 'text-subtle']],
  [['}', 'text-subtle']],
  [],
  [['await ', 'text-violet'], ['entwickle', 'text-[#e6c07b]'], ['(', 'text-subtle'], ['naechsteIdee', 'text-fg'], [')', 'text-subtle']],
]

function CodeWindow({ play }: { play: boolean }) {
  const reduce = useReducedMotion()
  const [lines, setLines] = useState(reduce ? code.length : 0)

  useEffect(() => {
    if (reduce || !play) return
    const t = setInterval(() => setLines((l) => (l >= code.length ? l : l + 1)), 260)
    return () => clearInterval(t)
  }, [reduce, play])

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#09090b]/90">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="size-2.5 rounded-full bg-white/10" />
        <span className="size-2.5 rounded-full bg-white/10" />
        <span className="size-2.5 rounded-full bg-white/10" />
        <span className="ml-3 font-mono text-xs text-subtle">arda.ts</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.75] sm:text-[13px]" aria-label="Code-Beispiel: Kurzprofil von Arda Dönmez">
        <code>
          {code.map((line, i) => (
            <div
              key={i}
              className="flex transition-opacity duration-500"
              style={{ opacity: i < lines ? 1 : 0 }}
            >
              <span className="mr-5 w-4 shrink-0 text-right text-white/15 select-none">{i + 1}</span>
              <span className="whitespace-pre">
                {line.map(([t, c], j) => (
                  <span key={j} className={c}>
                    {t}
                  </span>
                ))}
                {i === Math.min(lines, code.length) - 1 && (
                  <span className="ml-0.5 inline-block h-[1.1em] w-[7px] translate-y-[3px] animate-pulse bg-accent" />
                )}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}

function ProfileCard({ play }: { play: boolean }) {
  return (
    <div className="frost edge relative rounded-[28px] p-2.5">
      <div className="mb-2.5 flex items-center gap-4 rounded-[20px] border border-white/[0.06] bg-black/30 p-4">
        {profile.photo ? (
          <img src={profile.photo} alt={`Porträt von ${profile.name}`} width={64} height={64} className="size-16 shrink-0 rounded-2xl object-cover ring-1 ring-white/10" />
        ) : (
          <div aria-hidden="true" className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-accent text-bg">
            <span className="text-xl font-semibold tracking-[-0.04em]">{profile.initials}</span>
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-medium">
            <T>{profile.name}</T>
          </p>
          <p className="text-sm text-muted">
            {profile.school} · {profile.department}
          </p>
          <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-subtle">
            <MapPin size={11} aria-hidden="true" /> {profile.location} · <LocalClock />
          </p>
        </div>
      </div>
      <CodeWindow play={play} />
    </div>
  )
}

/** Teilt die Headline in zwei Zeilen; das erste Wort der zweiten Zeile wird zur Serifen-Kursive. */
function splitHeadline(text: string) {
  const words = text.split(' ')
  const cut = Math.max(1, Math.floor(words.length / 2))
  return [words.slice(0, cut), words.slice(cut)]
}

function MaskLine({ children, delay, play }: { children: React.ReactNode; delay: number; play: boolean }) {
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        className="block will-change-transform"
        initial={{ y: '108%', rotate: 3 }}
        animate={play ? { y: '0%', rotate: 0 } : undefined}
        transition={{ duration: 1.25, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export function Hero() {
  const play = useIntroDone()
  const reduce = useReducedMotion()
  const fine = useFinePointer()
  const ref = useRef<HTMLElement>(null)

  // Parallax beim Wegscrollen
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '28%'])
  const cardY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%'])
  const fade = useTransform(scrollYProgress, [0.15, 0.8], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94])

  // Lichtflächen folgen der Maus (Tiefenwirkung)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 40, damping: 18 })
  const sy = useSpring(my, { stiffness: 40, damping: 18 })
  const blobAx = useTransform(sx, (v) => v * 70)
  const blobAy = useTransform(sy, (v) => v * 50)
  const blobBx = useTransform(sx, (v) => v * -90)
  const blobBy = useTransform(sy, (v) => v * -60)

  const [line1, line2] = splitHeadline(hero.headlineA)
  const after = (d: number) => (play ? d : 0)

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden px-[var(--pad-x)] pt-28 pb-14 md:pt-32"
      onPointerMove={(e) => {
        if (!fine || reduce) return
        mx.set(e.clientX / window.innerWidth - 0.5)
        my.set(e.clientY / window.innerHeight - 0.5)
      }}
    >
      {/* ── Hintergrund: Atmosphäre in Schichten ── */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : undefined}
        transition={{ duration: 1.6, ease }}
      >
        <div className="grid-bg absolute inset-0" />
        <NetworkCanvas className="absolute inset-0 h-full w-full opacity-40 [mask-image:radial-gradient(ellipse_at_75%_35%,black_5%,transparent_65%)]" />
        <motion.div style={{ x: blobAx, y: blobAy }} className="absolute -top-[20%] right-[-10%] h-[70vh] w-[70vw] max-w-[900px]">
          <div className="animate-aurora h-full w-full rounded-full bg-[radial-gradient(closest-side,rgb(var(--accent-rgb)/0.16),transparent)] blur-2xl" />
        </motion.div>
        <motion.div style={{ x: blobBx, y: blobBy }} className="absolute bottom-[-25%] left-[-15%] h-[70vh] w-[65vw] max-w-[900px]">
          <div className="animate-aurora h-full w-full rounded-full bg-[radial-gradient(closest-side,rgb(var(--violet-rgb)/0.18),transparent)] blur-2xl [animation-delay:-7s]" />
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-bg" />
      </motion.div>

      <div className="mx-auto flex w-full max-w-[88rem] flex-1 flex-col">
        {/* ── Meta-Zeile ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={play ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1, delay: after(0.55), ease }}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <span className="glass inline-flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-3 text-[13px] text-fg/90">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-ok" />
            </span>
            <ScrambleText text={profile.status} delay={after(0.7)} play={play} />
          </span>
          <span className="eyebrow hidden sm:block">
            {profile.department} — {profile.school}
          </span>
        </motion.div>

        {/* ── Headline ── */}
        <motion.div style={reduce ? undefined : { y: textY, opacity: fade, scale }} className="mt-12 origin-top-left md:mt-16">
          <h1 id="hero-title" className="text-balance">
            <span className="sr-only">
              {hero.headlineA} {hero.headlineB}
            </span>
            <span aria-hidden="true" className="block text-[clamp(3rem,9.6vw,10rem)] leading-[0.9] font-semibold tracking-[-0.06em]">
              <MaskLine delay={after(0.15)} play={play}>
                {line1.join(' ')}
              </MaskLine>
              <MaskLine delay={after(0.27)} play={play}>
                <span className="serif pr-[0.12em] text-accent">{line2[0]}</span>
                {line2.slice(1).join(' ')}
              </MaskLine>
            </span>
            <span aria-hidden="true" className="mt-6 block overflow-hidden md:mt-8">
              <motion.span
                className="block text-[clamp(1.25rem,2.4vw,2.25rem)] leading-tight font-medium tracking-[-0.03em] text-fg/60"
                initial={{ y: '110%' }}
                animate={play ? { y: '0%' } : undefined}
                transition={{ duration: 1.1, delay: after(0.5), ease }}
              >
                {hero.headlineB}
              </motion.span>
            </span>
          </h1>
        </motion.div>

        {/* ── Unterer Bereich: Text + Profilkarte ── */}
        <div className="mt-10 grid items-start gap-14 md:mt-14 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-20">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={play ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 1.1, delay: after(0.75), ease }}
              className="max-w-xl text-lg leading-relaxed text-pretty text-muted"
            >
              {hero.sub}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={play ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 1.1, delay: after(0.95), ease }}
              className="mt-10 flex flex-col gap-3 sm:flex-row"
            >
              <Button href="#projects">
                Meine Projekte entdecken
                <SwapArrow />
              </Button>
              <Button href="#contact" variant="ghost">
                Kontakt aufnehmen
              </Button>
            </motion.div>
          </div>

          <motion.div style={reduce ? undefined : { y: cardY }} className="lg:-mt-16">
            <motion.div
              initial={{ opacity: 0, y: 60, rotateX: 18, scale: 0.94 }}
              animate={play ? { opacity: 1, y: 0, rotateX: 0, scale: 1 } : undefined}
              transition={{ duration: 1.4, delay: after(0.85), ease }}
              style={{ transformPerspective: 1200 }}
              className="mx-auto w-full max-w-md lg:max-w-none"
            >
              <div className="animate-float motion-reduce:animate-none">
                <TiltCard className="rounded-[28px]" max={6}>
                  <ProfileCard play={play} />
                </TiltCard>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* ── Scroll-Hinweis ── */}
        <motion.a
          href="#about"
          initial={{ opacity: 0 }}
          animate={play ? { opacity: 1 } : undefined}
          transition={{ duration: 1, delay: after(1.3) }}
          className="group mt-auto hidden items-center gap-4 self-start pt-14 text-xs text-subtle transition-colors hover:text-fg md:flex"
        >
          <span className="relative block h-10 w-px overflow-hidden bg-white/10">
            <span className="animate-scroll-line absolute inset-0 bg-accent" />
          </span>
          <span className="eyebrow link-line group-hover:text-fg">Mehr erfahren</span>
        </motion.a>
      </div>
    </section>
  )
}
