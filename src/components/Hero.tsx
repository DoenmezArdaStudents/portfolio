import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, ArrowDown, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { hero, profile } from '../content/profile'
import { NetworkCanvas } from './NetworkCanvas'
import { Button, T } from './ui'
import { LocalClock, ScrambleText, TiltCard, WordReveal } from './fx'

const ease = [0.22, 1, 0.36, 1] as const

/* Code-Zeilen der Hero-Visualisierung: [Text, Farbklasse][] pro Zeile */
type Tok = [string, string]
const code: Tok[][] = [
  [['const ', 'text-violet'], ['arda', 'text-fg'], [' = {', 'text-subtle']],
  [['  schule', 'text-accent'], [': ', 'text-subtle'], ["'HTL Leonding'", 'text-[#a5e3b5]'], [',', 'text-subtle']],
  [['  fachrichtung', 'text-accent'], [': ', 'text-subtle'], ["'Informatik'", 'text-[#a5e3b5]'], [',', 'text-subtle']],
  [['  neugierig', 'text-accent'], [': ', 'text-subtle'], ['true', 'text-[#f5b38a]'], [',', 'text-subtle']],
  [['  ziel', 'text-accent'], [': ', 'text-subtle'], ["'echter Mehrwert'", 'text-[#a5e3b5]'], [',', 'text-subtle']],
  [['}', 'text-subtle']],
  [],
  [['await ', 'text-violet'], ['entwickle', 'text-[#e6c07b]'], ['(', 'text-subtle'], ['naechsteIdee', 'text-fg'], [')', 'text-subtle']],
]

function CodeWindow() {
  const reduce = useReducedMotion()
  const [lines, setLines] = useState(reduce ? code.length : 0)

  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setLines((l) => (l >= code.length ? l : l + 1)), 260)
    return () => clearInterval(t)
  }, [reduce])

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-[#0c0c10]/90 shadow-2xl shadow-black/50">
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
                  <span className="ml-0.5 inline-block h-[1.1em] w-[7px] translate-y-[3px] animate-pulse bg-accent/80" />
                )}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}

function ProfileCard() {
  return (
    <div className="glass relative rounded-3xl p-3 shadow-[0_0_80px_-20px_rgb(109_155_255/0.35)]">
      <div className="mb-3 flex items-center gap-4 rounded-2xl border border-line bg-raised/60 p-4">
        {profile.photo ? (
          <img src={profile.photo} alt={`Porträt von ${profile.name}`} width={72} height={72} className="size-[72px] shrink-0 rounded-2xl object-cover ring-1 ring-white/10" />
        ) : (
          <div
            aria-hidden="true"
            className="grid size-[72px] shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-accent/30 to-violet/25 ring-1 ring-white/10"
          >
            <span className="text-xl font-semibold tracking-tight text-fg">{profile.initials}</span>
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-medium">
            <T>{profile.name}</T>
          </p>
          <p className="text-sm text-muted">
            {profile.school} · {profile.department}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-subtle">
            <MapPin size={12} aria-hidden="true" /> {profile.location} · <LocalClock />
          </p>
        </div>
      </div>
      <CodeWindow />
    </div>
  )
}

export function Hero() {
  // Parallax beim Wegscrollen: direkt an die Scrollposition gekoppelt (oben = unverändert)
  const { scrollY } = useScroll()
  const textY = useTransform(scrollY, [0, 800], [0, 220])
  const cardY = useTransform(scrollY, [0, 800], [0, -90])
  const fade = useTransform(scrollY, [80, 650], [1, 0])
  const blur = useTransform(scrollY, [80, 650], ['blur(0px)', 'blur(8px)'])

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden px-5 pt-28 pb-20 sm:px-8 md:pt-36 md:pb-28">
      {/* Hintergrund */}
      <div className="grid-bg pointer-events-none absolute inset-0 -z-20" />
      <NetworkCanvas className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-70 [mask-image:radial-gradient(ellipse_at_70%_40%,black_10%,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-accent/[0.12] blur-[120px]" />
      <div className="pointer-events-none absolute top-40 right-[-10%] -z-10 h-[400px] w-[500px] rounded-full bg-violet/[0.10] blur-[120px]" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
        <motion.div style={{ y: textY, opacity: fade, filter: blur }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="glass mb-8 inline-flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-3 text-[13px] text-fg/90 sm:text-sm"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-ok" />
            </span>
            <ScrambleText text={profile.status} delay={0.3} />
          </motion.div>

          <h1 id="hero-title" className="text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-7xl lg:text-[4.25rem]">
            <WordReveal text={hero.headlineA} className="block text-fg" delay={0.1} />
            <motion.span
              className="text-gradient mt-4 block text-[0.62em] leading-[1.15] tracking-[-0.03em]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease }}
            >
              {hero.headlineB}
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.32, ease }}
            className="mt-7 max-w-xl text-lg leading-relaxed text-pretty text-muted"
          >
            {hero.sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.44, ease }}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Button href="#projects">
              Meine Projekte entdecken
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Button>
            <Button href="#contact" variant="ghost">
              Kontakt aufnehmen
            </Button>
          </motion.div>
        </motion.div>

        <motion.div style={{ y: cardY }}>
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.3, ease }}
          className="mx-auto w-full max-w-md lg:max-w-none"
        >
          <TiltCard className="rounded-3xl" max={7}>
            <ProfileCard />
          </TiltCard>
        </motion.div>
        </motion.div>
      </div>

      <a
        href="#about"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs text-subtle transition-colors hover:text-fg md:flex"
      >
        <ArrowDown size={14} className="animate-bounce motion-reduce:animate-none" aria-hidden="true" /> Mehr erfahren
      </a>
    </section>
  )
}
