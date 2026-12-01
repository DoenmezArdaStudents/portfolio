import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'

/**
 * Scroll-gesteuerte Zeitleiste.
 * Die Linie füllt sich beim Scrollen. Sobald ihre Spitze einen Punkt erreicht
 * (bei ~60 % der Bildschirmhöhe), leuchtet der Punkt auf und der Eintrag wird
 * hervorgehoben. Beim Zurückscrollen läuft alles rückwärts.
 */
const TRIGGER = '60%'

export function Timeline({ items }: { items: { key: string; content: ReactNode }[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${TRIGGER}`, `end ${TRIGGER}`] })
  const fill = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })

  return (
    <ol ref={ref} className="relative pl-8 sm:pl-10">
      {/* Grundlinie */}
      <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-px bg-line" />
      {/* Fortschrittslinie */}
      <motion.span
        aria-hidden="true"
        style={{ scaleY: reduce ? 1 : fill }}
        className="absolute top-0 bottom-0 left-0 w-px origin-top bg-gradient-to-b from-accent via-accent to-violet shadow-[0_0_12px_rgb(109_155_255/0.7)]"
      />
      {items.map((item) => (
        <TimelineItem key={item.key} reduce={!!reduce}>
          {item.content}
        </TimelineItem>
      ))}
    </ol>
  )
}

function TimelineItem({ children, reduce }: { children: ReactNode; reduce: boolean }) {
  const ref = useRef<HTMLLIElement>(null)
  const [active, setActive] = useState(reduce)
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${TRIGGER}`, `start ${TRIGGER}`] })

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!reduce) setActive(v > 0)
  })

  const on = reduce || active

  return (
    <li ref={ref} className="relative pb-20 last:pb-2 md:pb-28">
      {/* Punkt */}
      <span aria-hidden="true" className="absolute top-1.5 -left-[calc(2rem+5px)] grid size-[9px] place-items-center sm:-left-[calc(2.5rem+5px)]">
        <motion.span
          className="absolute size-[9px] rounded-full"
          initial={false}
          animate={{
            scale: on ? 1 : 0.75,
            backgroundColor: on ? 'rgb(109 155 255)' : 'rgb(60 62 72)',
            boxShadow: on
              ? '0 0 0 4px var(--color-bg), 0 0 18px rgb(109 155 255 / 0.9)'
              : '0 0 0 4px var(--color-bg), 0 0 0px rgb(109 155 255 / 0)',
          }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
        {/* kurzer Puls beim Erreichen */}
        {on && !reduce && (
          <motion.span
            key="pulse"
            className="absolute size-[9px] rounded-full bg-accent"
            initial={{ scale: 1, opacity: 0.6 }}
            animate={{ scale: 3.2, opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        )}
      </span>

      {/* Inhalt */}
      <motion.div
        initial={false}
        animate={{ opacity: on ? 1 : 0.3, x: on ? 0 : 16, filter: on ? 'blur(0px)' : 'blur(1.5px)' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </li>
  )
}
