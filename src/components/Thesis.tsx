import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { Handshake, Lightbulb, ListChecks, Rocket, Sparkles, Code2, type LucideIcon } from 'lucide-react'
import { useRef } from 'react'
import { thesis } from '../content/profile'
import { Button, Eyebrow, Reveal, Section, SwapArrow } from './ui'
import { WordReveal, ease, trackSpotlight } from './fx'

const pointIcons: LucideIcon[] = [Lightbulb, Code2, Sparkles, Handshake, ListChecks, Rocket]

/** Ablauf: Linie zeichnet sich beim Scrollen, Schritte rasten nacheinander ein. */
function Steps() {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 60%'] })
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })

  return (
    <ol ref={ref} className="relative grid gap-8 md:grid-cols-5 md:gap-6">
      {/* Linie: mobil vertikal, ab md horizontal */}
      <span aria-hidden="true" className="absolute top-0 bottom-0 left-[19px] w-px bg-white/10 md:top-[19px] md:right-[10%] md:bottom-auto md:left-[10%] md:h-px md:w-auto" />
      <motion.span
        aria-hidden="true"
        style={reduce ? undefined : { scaleX: draw }}
        className="absolute top-[19px] right-[10%] left-[10%] hidden h-px origin-left bg-accent shadow-[0_0_12px_rgb(var(--accent-rgb)/0.6)] md:block"
      />
      <motion.span
        aria-hidden="true"
        style={reduce ? undefined : { scaleY: draw }}
        className="absolute top-0 bottom-0 left-[19px] w-px origin-top bg-accent md:hidden"
      />
      {thesis.steps.map((s, i) => (
        <motion.li
          key={s.title}
          className="relative flex gap-5 md:flex-col md:items-center md:text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.9, delay: i * 0.1, ease }}
        >
          <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-accent/50 bg-bg font-mono text-xs text-accent">
            {String(i + 1).padStart(2, '0')}
          </span>
          <div>
            <p className="text-lg font-medium tracking-tight md:mt-5">{s.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  )
}

export function Thesis() {
  return (
    <Section id="collaboration" className="overflow-hidden">
      <div className="pointer-events-none absolute top-0 left-1/2 -z-10 h-[700px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--violet-rgb)/0.12),transparent)]" />

      <Reveal y={10}>
        <Eyebrow index="04" label="Zusammenarbeit" className="mb-12 md:mb-16" />
      </Reveal>

      <div className="mx-auto mb-20 max-w-5xl text-center md:mb-28">
        <h2 id="collaboration-title" className="display-lg text-balance">
          <WordReveal text={thesis.title} accentLast />
        </h2>
        <Reveal delay={0.2} className="mx-auto mt-10 max-w-2xl space-y-4 text-lg leading-relaxed text-pretty text-muted">
          {thesis.text.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </Reveal>
      </div>

      {/* Was man bei einer Zusammenarbeit erwarten kann */}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {thesis.points.map((p, i) => {
          const Icon = pointIcons[i % pointIcons.length]
          return (
            <motion.li
              key={p.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease }}
            >
              <article
                onPointerMove={trackSpotlight}
                className="spotlight edge group relative h-full overflow-hidden rounded-[24px] bg-white/[0.02] p-7 transition-colors duration-500 hover:bg-white/[0.04] sm:p-8"
              >
                <div className="relative z-[1]">
                  <div className="mb-10 flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-fg transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-[-8deg] group-hover:border-accent group-hover:bg-accent group-hover:text-bg">
                      <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-subtle">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mb-2.5 text-xl font-medium tracking-[-0.02em]">{p.title}</h3>
                  <p className="text-[15px] leading-relaxed text-muted">{p.text}</p>
                </div>
              </article>
            </motion.li>
          )
        })}
      </ul>

      {/* Möglicher Ablauf */}
      <div className="mt-28 md:mt-36">
        <Reveal>
          <h3 className="mb-14 text-center text-sm font-medium text-subtle">So könnte unsere Zusammenarbeit aussehen</h3>
        </Reveal>
        <Steps />
      </div>

      {/* Call-to-Action */}
      <Reveal className="mt-28 md:mt-36">
        <div className="edge relative overflow-hidden rounded-[32px] bg-surface p-8 sm:p-14 lg:p-20">
          <div aria-hidden="true" className="animate-aurora pointer-events-none absolute -top-1/2 -right-1/4 h-[160%] w-[80%] rounded-full bg-[radial-gradient(closest-side,rgb(var(--accent-rgb)/0.16),transparent)]" />
          <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
            <div>
              <p className="display-md text-balance">Eine Idee im Kopf?</p>
              <p className="serif mt-3 text-[clamp(1.75rem,3.4vw,3rem)] leading-tight text-accent">Lassen Sie uns darüber sprechen.</p>
            </div>
            <Button href="#contact" className="shrink-0">
              Zusammenarbeit besprechen
              <SwapArrow />
            </Button>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
