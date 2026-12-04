import { AnimatePresence, motion, useMotionValue, useReducedMotion, type Variants } from 'motion/react'
import { ArrowLeft, ArrowRight, ImageIcon, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { isPlaceholder, projects, type Project } from '../content/profile'
import { LiveEditor } from './LiveEditor'
import { GithubIcon, Eyebrow, Reveal, Section, SectionHeader, SwapArrow, T, linkOrNone } from './ui'
import { Magnetic, ease, easeCine } from './fx'

/** Anzeigedauer pro Projekt im Autoplay */
const INTERVAL = 7000
const pad = (n: number) => String(n).padStart(2, '0')

/* ── Bildebene ──────────────────────────────────────────────── */
function ProjectVisual({ project, index }: { project: Project; index: number }) {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={`Screenshot von ${project.name}`}
        loading={index === 0 ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover object-top select-none"
      />
    )
  }
  // Platzhalter-Grafik: abstraktes Interface
  const hue = ['from-accent/20 to-violet/10', 'from-violet/25 to-accent/10', 'from-accent/15 to-cyan-400/10'][index % 3]
  return (
    <div className={`relative h-full w-full bg-gradient-to-br ${hue}`}>
      <div className="grid-bg absolute inset-0 opacity-70" />
      <div className="absolute inset-x-[10%] top-[12%] bottom-0 rounded-t-xl border border-b-0 border-white/10 bg-bg/70 p-5">
        <div className="mb-4 flex gap-1.5">
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
        </div>
        <div className="space-y-2.5">
          <div className="h-2 w-2/5 rounded bg-white/15" />
          <div className="h-2 w-4/5 rounded bg-white/[0.07]" />
          <div className="h-2 w-3/5 rounded bg-white/[0.07]" />
        </div>
      </div>
      <span className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[11px] text-fg/70 backdrop-blur">
        <ImageIcon size={12} aria-hidden="true" /> Screenshot folgt
      </span>
    </div>
  )
}

/* Bildwechsel: neues Bild wischt per Clip-Maske herein, altes weicht zurück */
const imageVariants: Variants = {
  enter: (dir: number) => ({ clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)', zIndex: 2 }),
  center: { clipPath: 'inset(0% 0% 0% 0%)', zIndex: 2, transition: { duration: 1.1, ease: easeCine } },
  exit: (dir: number) => ({ zIndex: 1, x: dir > 0 ? '-12%' : '12%', opacity: 0.25, transition: { duration: 1.1, ease: easeCine } }),
}

/* Detail-Text: gestaffelte Einblendung */
const panel: Variants = {
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
  hide: {},
}
const item: Variants = {
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
  hide: { opacity: 0, y: 18, transition: { duration: 0.25 } },
}
const titleLine: Variants = {
  show: { y: '0%', transition: { duration: 1, ease } },
  hide: { y: '110%', transition: { duration: 0.3 } },
}

function ProjectDetails({ project, index, active }: { project: Project; index: number; active: boolean }) {
  const github = linkOrNone(project.github)
  const demo = linkOrNone(project.demo)
  const draft = isPlaceholder(project.name)

  return (
    <motion.div
      role="group"
      aria-roledescription="Folie"
      aria-label={`${index + 1} von ${projects.length}: ${project.name}`}
      aria-hidden={!active}
      inert={!active}
      className={`col-start-1 row-start-1 flex flex-col ${active ? '' : 'pointer-events-none'}`}
      variants={panel}
      initial={false}
      animate={active ? 'show' : 'hide'}
    >
      <motion.p variants={item} className="mb-5 flex items-center gap-3 font-mono text-xs text-subtle">
        <span className="text-accent">{pad(index + 1)}</span>
        <span className="h-px w-8 bg-line" />
        {project.role && <T>{project.role}</T>}
      </motion.p>

      <h3 className="overflow-hidden pb-[0.08em] text-[clamp(2.25rem,4.4vw,4rem)] leading-[0.95] font-semibold tracking-[-0.05em] text-balance">
        <motion.span variants={titleLine} className="block">
          <T>{project.name}</T>
        </motion.span>
      </h3>
      {draft && (
        <motion.span variants={item} className="mt-3 w-fit rounded-full border border-dashed border-violet/40 px-2.5 py-0.5 text-[11px] text-violet">
          Platzhalter
        </motion.span>
      )}

      <motion.p variants={item} className="mt-6 text-lg leading-relaxed text-pretty text-fg/80">
        <T>{project.description}</T>
      </motion.p>

      <motion.dl variants={item} className="mt-8 grid gap-5 border-t border-line pt-6 text-sm">
        <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-4">
          <dt className="eyebrow !text-[10px]">Meine Rolle</dt>
          <dd className="text-fg/90">
            <T>{project.role}</T>
          </dd>
        </div>
        {project.challenge && (
          <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="eyebrow !text-[10px]">Herausforderung & Lösung</dt>
            <dd className="leading-relaxed text-muted">
              <T>{project.challenge}</T>
            </dd>
          </div>
        )}
      </motion.dl>

      <motion.ul variants={item} className="mt-7 flex flex-wrap gap-1.5" aria-label="Verwendete Technologien">
        {project.tech.map((t) => (
          <li key={t} className="chip !py-1 font-mono !text-[11.5px]">
            <T>{t}</T>
          </li>
        ))}
      </motion.ul>

      <motion.div variants={item} className="mt-auto flex flex-wrap gap-2.5 pt-9">
        {demo && (
          <a href={demo} target="_blank" rel="noopener noreferrer" className="btn btn-primary group !min-h-11 !px-5 !text-sm" data-cursor="Öffnen">
            Live-Demo <SwapArrow size={15} up />
          </a>
        )}
        {github ? (
          <a href={github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost group !min-h-11 !px-5 !text-sm" data-cursor="Code">
            <GithubIcon className="size-4" /> GitHub
          </a>
        ) : demo ? null : (
          <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-dashed border-line px-5 text-sm text-subtle">
            <GithubIcon className="size-4" /> GitHub-Link ergänzen
          </span>
        )}
      </motion.div>
    </motion.div>
  )
}

/* ── Slideshow ──────────────────────────────────────────────── */
function ProjectSlideshow() {
  const reduce = useReducedMotion()
  const count = projects.length
  const [[index, dir], setState] = useState<[number, number]>([0, 1])
  const [userPaused, setUserPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const [inView, setInView] = useState(false)
  const progress = useMotionValue(0)
  const root = useRef<HTMLDivElement>(null)

  const go = useCallback(
    (next: number, d: number) => {
      setState([(next + count) % count, d])
      progress.set(0)
    },
    [count, progress],
  )
  const next = useCallback(() => go(index + 1, 1), [go, index])
  const prev = useCallback(() => go(index - 1, -1), [go, index])

  const autoplay = count > 1 && !reduce && !userPaused
  const running = autoplay && !hover && !focusWithin && inView

  // Nur laufen, wenn sichtbar
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Fortschritt per rAF – keine React-Renders pro Frame
  useEffect(() => {
    if (!running) return
    let raf = 0
    let last = performance.now()
    const tick = (t: number) => {
      const dt = t - last
      last = t
      if (!document.hidden) {
        const p = progress.get() + dt / INTERVAL
        if (p >= 1) {
          next()
          return
        }
        progress.set(p)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running, next, progress])

  // Bilder vorladen, damit der Wechsel sofort sitzt
  useEffect(() => {
    projects.forEach((p) => {
      if (p.image) {
        const img = new Image()
        img.src = p.image
      }
    })
  }, [])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      next()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prev()
    }
  }

  const project = projects[index]

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="Karussell"
      aria-label="Projekte"
      onKeyDown={onKey}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocusWithin(false)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
        {/* Bühne */}
        <Reveal y={40}>
          <div className="relative">
            <motion.div
              className="group relative aspect-[16/10] cursor-grab touch-pan-y overflow-hidden rounded-[28px] bg-surface active:cursor-grabbing sm:aspect-[2/1]"
              data-cursor={count > 1 ? 'Ziehen' : undefined}
              drag={count > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              dragSnapToOrigin
              onDragEnd={(_, info) => {
                if (info.offset.x < -70 || info.velocity.x < -500) next()
                else if (info.offset.x > 70 || info.velocity.x > 500) prev()
              }}
            >
              <AnimatePresence initial={false} custom={dir}>
                <motion.div
                  key={index}
                  custom={dir}
                  variants={imageVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0"
                >
                  <motion.div
                    className="h-full w-full"
                    initial={{ scale: reduce ? 1 : 1.25 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.6, ease }}
                  >
                    <div className="h-full w-full transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]">
                      <ProjectVisual project={project} index={index} />
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* Vignette + Nummer */}
              <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-black/70 via-black/0 to-black/10" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] flex items-end justify-between p-5 sm:p-7">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={index}
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.6, ease }}
                    className="text-5xl leading-none font-semibold tracking-[-0.06em] text-fg sm:text-7xl"
                  >
                    {pad(index + 1)}
                  </motion.span>
                </AnimatePresence>
                <span className="font-mono text-xs text-fg/70">/ {pad(count)}</span>
              </div>
              <div className="pointer-events-none absolute inset-0 z-[5] rounded-[inherit] ring-1 ring-white/10 ring-inset" />
            </motion.div>
          </div>
        </Reveal>

        {/* Details – alle Projekte im DOM gestapelt, damit die Höhe beim Wechsel stabil bleibt */}
        <Reveal delay={0.1} className="grid" y={40}>
          {projects.map((p, i) => (
            <ProjectDetails key={p.name + i} project={p} index={i} active={i === index} />
          ))}
        </Reveal>
      </div>

      {/* Steuerung */}
      {count > 1 && (
        <Reveal delay={0.15} className="mt-10 flex flex-col gap-6 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <ul className="grid flex-1 gap-4 sm:max-w-2xl" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {projects.map((p, i) => (
              <li key={p.name + i}>
                <button
                  type="button"
                  onClick={() => i !== index && go(i, i > index ? 1 : -1)}
                  aria-label={`Projekt ${i + 1}: ${p.name}`}
                  aria-current={i === index ? 'true' : undefined}
                  className="group w-full text-left"
                >
                  <span className="relative block h-[2px] overflow-hidden rounded-full bg-white/10">
                    {i === index && (
                      <motion.span
                        className="absolute inset-0 origin-left bg-accent"
                        style={{ scaleX: autoplay ? progress : 1 }}
                      />
                    )}
                    {i < index && !autoplay && <span className="absolute inset-0 bg-white/25" />}
                  </span>
                  <span
                    className={`mt-3 flex items-baseline gap-2 text-sm transition-colors duration-300 ${
                      i === index ? 'text-fg' : 'text-subtle group-hover:text-fg'
                    }`}
                  >
                    <span className="font-mono text-[11px]">{pad(i + 1)}</span>
                    <span className="truncate">{p.name}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {!reduce && (
              <button
                type="button"
                onClick={() => setUserPaused((v) => !v)}
                aria-label={userPaused ? 'Automatischen Wechsel starten' : 'Automatischen Wechsel pausieren'}
                className="grid size-12 place-items-center rounded-full text-muted transition-colors hover:text-fg"
              >
                {userPaused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
            <Magnetic strength={0.3}>
              <button
                type="button"
                onClick={prev}
                aria-label="Vorheriges Projekt"
                className="grid size-14 place-items-center rounded-full border border-white/15 transition-all duration-500 hover:border-fg hover:bg-fg hover:text-bg"
              >
                <ArrowLeft size={18} />
              </button>
            </Magnetic>
            <Magnetic strength={0.3}>
              <button
                type="button"
                onClick={next}
                aria-label="Nächstes Projekt"
                className="grid size-14 place-items-center rounded-full bg-fg text-bg transition-all duration-500 hover:bg-accent"
              >
                <ArrowRight size={18} />
              </button>
            </Magnetic>
          </div>
        </Reveal>
      )}

      {/* Ansage für Screenreader, nur bei manueller Bedienung */}
      <p className="sr-only" aria-live={running ? 'off' : 'polite'} aria-atomic="true">
        Projekt {index + 1} von {count}: {project.name}
      </p>
    </div>
  )
}

export function Projects() {
  return (
    <Section id="projects" className="overflow-hidden">
      <SectionHeader
        id="projects-title"
        index="03"
        label="Projekte"
        title="Was ich bisher gebaut habe."
        intro="Eine Auswahl an Projekten aus Schule und Freizeit. Zu jedem Projekt: was es tut, welche Rolle ich hatte und was ich dabei gelernt habe."
      />

      <ProjectSlideshow />

      {/* Live-Editor: ein Projekt wird programmiert */}
      <div className="mt-32 md:mt-44">
        <Reveal y={10}>
          <Eyebrow label="Live-Editor" className="mb-8" />
        </Reveal>
        <Reveal className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h3 className="text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
              Typischer <span className="serif text-accent">Alltag</span>
            </h3>
            <p className="mt-3 max-w-xl text-muted">Schritt für Schritt: Komponente schreiben, Test ergänzen, prüfen, bauen und committen.</p>
          </div>
          <p className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-subtle">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-ok" />
            </span>
            Animierter Beispielcode
          </p>
        </Reveal>
        <Reveal>
          <div className="edge relative overflow-hidden rounded-[28px] bg-[#0a0a0d] shadow-[0_60px_120px_-50px_rgb(var(--accent-rgb)/0.18)]">
            <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
            <LiveEditor className="relative block h-[560px] w-full sm:h-[500px]" />
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
