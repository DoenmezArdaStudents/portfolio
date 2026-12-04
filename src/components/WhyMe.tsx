import { motion } from 'motion/react'
import { Cpu, GraduationCap, Puzzle, Zap, type LucideIcon } from 'lucide-react'
import { whyMe } from '../content/profile'
import { Section, SectionHeader } from './ui'
import { ease } from './fx'

const icons: LucideIcon[] = [Cpu, GraduationCap, Puzzle, Zap]

export function WhyMe() {
  return (
    <Section id="why">
      <SectionHeader
        id="why-title"
        index="05"
        label="Warum mit mir zusammenarbeiten?"
        title="Was ich mitbringe."
        intro="Keine jahrelange Berufserfahrung, aber die richtige Einstellung, um sie zu sammeln."
      />
      <ul className="border-t border-line">
        {whyMe.map((item, i) => {
          const Icon = icons[i % icons.length]
          return (
            <motion.li
              key={item.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.9, delay: i * 0.06, ease }}
              className="group relative overflow-hidden border-b border-line"
            >
              {/* Fläche, die beim Hover von unten aufzieht */}
              <span
                aria-hidden="true"
                className="absolute inset-0 origin-bottom scale-y-0 bg-white/[0.025] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
              />
              <article className="relative grid gap-4 py-9 sm:grid-cols-[4rem_minmax(0,1fr)] md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,1.1fr)] md:items-center md:gap-10 md:py-12">
                <span className="font-mono text-sm text-subtle transition-colors duration-500 group-hover:text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="flex items-center gap-4 text-[clamp(1.75rem,3.4vw,3rem)] leading-none font-semibold tracking-[-0.045em] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:translate-x-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/10 text-fg transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-bg">
                    <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  {item.title}
                </h3>
                <p className="leading-relaxed text-pretty text-muted sm:col-start-2 md:col-start-auto">{item.text}</p>
              </article>
            </motion.li>
          )
        })}
      </ul>
    </Section>
  )
}
