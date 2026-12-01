import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'
import { WordReveal } from './fx'

export type TimelineEntry = {
  key: string
  /** Große Hintergrundzahl, z. B. das Startjahr */
  year: string
  /** Kurzer Name für die Navigation links (z. B. Firma oder Schule) */
  short: string
  content: ReactNode
}

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Gepinnte Zeitleiste: Der Abschnitt bleibt beim Scrollen am Bildschirm stehen,
 * pro Eintrag wird ungefähr eine Bildschirmhöhe gescrollt und es ist immer nur
 * EIN Eintrag sichtbar. Die Stationen links sind anklickbar.
 */
export function PinnedTimeline({
  id,
  label,
  title,
  items,
}: {
  id: string
  label: string
  title: string
  items: TimelineEntry[]
}) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const n = items.length
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(1)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 })
  const bgY = useTransform(scrollYProgress, [0, 1], ['10%', '-10%'])

  const current = useRef(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(n - 1, Math.max(0, Math.floor(v * n)))
    if (next === current.current) return
    setDir(next > current.current ? 1 : -1)
    current.current = next
    setIndex(next)
  })

  /** Scrollt so, dass Station i in der Mitte ihres Scroll-Bereichs steht. */
  const goTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const range = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + ((i + 0.5) / n) * range, behavior: reduce ? 'auto' : 'smooth' })
  }

  const item = items[index]

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={`${id}-title`}
      className="relative border-t border-line"
      style={{ height: `${n * 90 + 40}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-5 sm:px-8">
        {/* Riesige Jahreszahl im Hintergrund */}
        <motion.div aria-hidden="true" style={{ y: bgY }} className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-end pr-[4vw]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={item.year + index}
              initial={{ opacity: 0, y: dir * 120, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: dir * -120, filter: 'blur(12px)' }}
              transition={{ duration: 0.8, ease }}
              className="text-outline font-semibold tracking-[-0.06em] select-none text-[34vw] leading-none lg:text-[22vw]"
            >
              {item.year}
            </motion.span>
          </AnimatePresence>
        </motion.div>
        <div className="pointer-events-none absolute top-1/2 left-1/3 -z-10 h-[500px] w-[700px] -translate-y-1/2 rounded-full bg-accent/[0.07] blur-[120px]" />

        <div className="mx-auto grid w-full max-w-6xl gap-10 pt-16 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          {/* Links: Überschrift + Stationen */}
          <div>
            <p className="mb-4 text-sm font-medium text-accent">{label}</p>
            <h2 id={`${id}-title`} className="text-4xl font-semibold tracking-[-0.03em] text-balance text-fg sm:text-5xl">
              <WordReveal text={title} />
            </h2>

            <div className="mt-8 flex items-baseline gap-3 font-mono text-sm text-subtle lg:mt-12">
              <span className="relative inline-block w-[2ch] overflow-hidden text-2xl text-fg">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={index}
                    className="inline-block"
                    initial={{ y: dir * 28, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: dir * -28, opacity: 0 }}
                    transition={{ duration: 0.45, ease }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span>/ {String(n).padStart(2, '0')}</span>
            </div>

            {/* Stationen (anklickbar) */}
            <ol className="relative mt-6 hidden pl-6 lg:block">
              <span aria-hidden="true" className="absolute top-2 bottom-2 left-[3px] w-px bg-line" />
              <motion.span
                aria-hidden="true"
                style={{ scaleY: progress }}
                className="absolute top-2 bottom-2 left-[3px] w-px origin-top bg-gradient-to-b from-accent to-violet shadow-[0_0_10px_rgb(109_155_255/0.8)]"
              />
              {items.map((it, i) => (
                <li key={it.key}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === index ? 'step' : undefined}
                    className={`group relative flex w-full items-center gap-3 py-2.5 text-left transition-colors ${i === index ? 'text-fg' : 'text-subtle hover:text-muted'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -left-6 size-[7px] rounded-full transition-all duration-500 ${
                        i <= index ? 'bg-accent shadow-[0_0_12px_rgb(109_155_255/0.9)]' : 'bg-white/20'
                      } ${i === index ? 'scale-150' : ''}`}
                    />
                    <span className="font-mono text-xs opacity-60">{it.year}</span>
                    <span className="font-medium">{it.short}</span>
                  </button>
                </li>
              ))}
            </ol>

            {/* Mobile: Fortschritt als Balken */}
            <div className="mt-4 flex gap-1.5 lg:hidden" aria-hidden="true">
              {items.map((it, i) => (
                <span key={it.key} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= index ? 'bg-accent' : 'bg-white/10'}`} />
              ))}
            </div>
          </div>

          {/* Rechts: immer genau ein Eintrag */}
          <div className="relative [perspective:1400px]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={item.key}
                custom={dir}
                initial={{ opacity: 0, y: dir * 90, rotateX: dir * -14, scale: 0.96, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: dir * -90, rotateX: dir * 14, scale: 0.96, filter: 'blur(10px)' }}
                transition={{ duration: 0.55, ease }}
                className="glass relative overflow-hidden rounded-[28px] p-7 shadow-[0_40px_120px_-40px_rgb(109_155_255/0.45)] sm:p-10"
              >
                <div className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-violet/20 blur-3xl" />
                <div className="relative">{item.content}</div>
              </motion.div>
            </AnimatePresence>

            {n > 1 && (
              <p className="mt-6 flex items-center gap-2 text-xs text-subtle">
                <motion.span
                  aria-hidden="true"
                  animate={reduce ? undefined : { y: [0, 4, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                >
                  ↓
                </motion.span>
                {index < n - 1 ? 'Weiterscrollen für die nächste Station' : 'Letzte Station'}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
