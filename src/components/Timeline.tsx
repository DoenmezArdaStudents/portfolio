import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useRef, type ReactNode } from 'react'
import { TiltCard } from './fx'

export type TimelineEntry = {
  key: string
  /** Startjahr, wird groß als Kontur in der Karte gezeigt */
  year: string
  /** Laufende Station (z. B. „heute“) – bekommt ein „Aktuell“-Abzeichen */
  current?: boolean
  content: ReactNode
}

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Kompakte Zeitleiste ohne Scroll-Sperre: Alle Stationen sind sichtbar.
 * Die Linie füllt sich beim Scrollen, Karten gleiten nacheinander herein.
 */
export function TimelineList({ items }: { items: TimelineEntry[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })

  return (
    <ol ref={ref} className="relative space-y-5 pl-7">
      <span aria-hidden="true" className="absolute top-3 bottom-3 left-[5px] w-px bg-line" />
      <motion.span
        aria-hidden="true"
        style={{ scaleY: reduce ? 1 : fill }}
        className="absolute top-3 bottom-3 left-[5px] w-px origin-top bg-gradient-to-b from-accent to-violet shadow-[0_0_10px_rgb(109_155_255/0.8)]"
      />
      {items.map((item, i) => (
        <motion.li
          key={item.key}
          className="relative"
          initial={{ opacity: 0, x: 40, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, delay: i * 0.12, ease }}
        >
          {/* Punkt */}
          <span aria-hidden="true" className="absolute top-7 -left-7 grid size-[11px] place-items-center">
            {item.current && <span className="absolute size-full animate-ping rounded-full bg-ok/60 motion-reduce:animate-none" />}
            <span
              className={`relative size-[11px] rounded-full ring-4 ring-bg ${
                item.current ? 'bg-ok shadow-[0_0_14px_rgb(74_222_128/0.9)]' : 'bg-accent shadow-[0_0_14px_rgb(109_155_255/0.9)]'
              }`}
            />
          </span>

          <TiltCard className="rounded-3xl" max={5}>
            <article className="glass card-hover relative overflow-hidden rounded-3xl p-6 sm:p-7">
              {/* Jahreszahl als Kontur */}
              <span
                aria-hidden="true"
                className="text-outline pointer-events-none absolute -right-2 -bottom-6 text-[7.5rem] leading-none font-semibold tracking-[-0.06em] select-none"
              >
                {item.year}
              </span>
              {item.current && (
                <span className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full border border-ok/25 bg-ok/[0.08] px-2.5 py-0.5 text-xs text-ok">
                  <span className="size-1.5 rounded-full bg-ok" /> Aktuell
                </span>
              )}
              <div className="relative">{item.content}</div>
            </article>
          </TiltCard>
        </motion.li>
      ))}
    </ol>
  )
}
