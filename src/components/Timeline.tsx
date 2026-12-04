import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { ease } from './fx'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { trackSpotlight } from './fx'

export type TimelineEntry = {
  key: string
  /** Startjahr, wird groß als Kontur in der Karte gezeigt */
  year: string
  /** Laufende Station (z. B. „heute“) – bekommt ein „Aktuell“-Abzeichen */
  current?: boolean
  content: ReactNode
}


/** Abstand vom oberen Kartenrand bis zur Mitte des Punktes (top-7 = 28px + halbe Punktgröße 5.5px) */
const DOT_CENTER = 33.5


/**
 * Kompakte Zeitleiste ohne Scroll-Sperre: Alle Stationen sind sichtbar.
 * Die Linie verläuft exakt von der Mitte des ersten bis zur Mitte des letzten Punktes
 * und füllt sich beim Scrollen. Karten blenden gestaffelt ein.
 */
export function TimelineList({ items, delayOffset = 0 }: { items: TimelineEntry[]; delayOffset?: number }) {
  const ref = useRef<HTMLOListElement>(null)
  const lastRef = useRef<HTMLLIElement>(null)
  const reduce = useReducedMotion()
  const [lineHeight, setLineHeight] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })

  // Linienlänge = Abstand zwischen erstem und letztem Punkt (passt sich an Kartenhöhen an)
  useLayoutEffect(() => {
    const ol = ref.current
    if (!ol) return
    const measure = () => setLineHeight(lastRef.current?.offsetTop ?? 0)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(ol)
    return () => ro.disconnect()
  }, [items.length])

  return (
    <ol ref={ref} className="relative space-y-5 pl-8">
      {items.length > 1 && (
        <>
          <span aria-hidden="true" className="absolute left-[5px] w-px bg-white/10" style={{ top: DOT_CENTER, height: lineHeight }} />
          <motion.span
            aria-hidden="true"
            className="absolute left-[5px] w-px origin-top bg-gradient-to-b from-ok/80 via-accent to-accent"
            style={{ top: DOT_CENTER, height: lineHeight, scaleY: reduce ? 1 : fill }}
          />
        </>
      )}

      {items.map((item, i) => (
        <motion.li
          key={item.key}
          ref={i === items.length - 1 ? lastRef : undefined}
          className="relative"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, delay: (delayOffset + i) * 0.12, ease }}
        >
          {/* Punkt – Mitte liegt exakt auf der Linie */}
          <span aria-hidden="true" className="absolute top-7 -left-8 grid size-[11px] place-items-center">
            <span
              className={`size-[11px] rounded-full ring-4 ring-bg ${
                item.current ? 'glow-ok bg-ok' : 'bg-accent shadow-[0_0_10px_rgb(var(--accent-rgb)/0.5)]'
              }`}
            />
          </span>

          <article onPointerMove={trackSpotlight} className="career-card overflow-hidden p-5 sm:p-7">
            {/* Jahreszahl als Kontur, unten rechts, nach oben ausgeblendet */}
            <span
              aria-hidden="true"
              className="career-year pointer-events-none absolute -right-3 -bottom-7 text-[6.5rem] leading-none font-semibold tracking-[-0.06em] select-none sm:text-[7.5rem]"
            >
              {item.year}
            </span>
            {item.current && (
              <span className="glow-ok absolute top-5 right-5 z-[1] inline-flex items-center gap-1.5 rounded-full border border-ok/25 bg-ok/[0.08] px-2.5 py-0.5 text-xs text-ok">
                <span className="size-1.5 rounded-full bg-ok" /> Aktuell
              </span>
            )}
            <div className="relative z-[1]">{item.content}</div>
          </article>
        </motion.li>
      ))}
    </ol>
  )
}

/**
 * Einheitliche Skill-Pills mit gleichen Abständen, maximal zwei Zeilen:
 * mobil als 2-Spalten-Raster (Text darf umbrechen), ab sm als fließende Zeile.
 */
export function Pills({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap" aria-label={label}>
      {items.map((t) => (
        <li
          key={t}
          className="flex min-w-0 items-center rounded-md border border-white/[0.07] bg-white/[0.035] px-2.5 py-1.5 hyphens-auto [overflow-wrap:anywhere] sm:hyphens-none text-[12.5px] leading-tight text-fg/85 sm:py-1 sm:leading-none sm:whitespace-nowrap"
        >
          {t}
        </li>
      ))}
    </ul>
  )
}
