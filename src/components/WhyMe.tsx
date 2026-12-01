import { Cpu, GraduationCap, Puzzle, Zap, type LucideIcon } from 'lucide-react'
import { whyMe } from '../content/profile'
import { Reveal, Section, SectionHeader } from './ui'
import { TiltCard } from './fx'

const icons: LucideIcon[] = [Cpu, GraduationCap, Puzzle, Zap]

export function WhyMe() {
  return (
    <Section id="why" className="border-t border-line">
      <SectionHeader
        id="why-title"
        label="Warum mit mir zusammenarbeiten?"
        title="Was ich mitbringe."
        intro="Keine jahrelange Berufserfahrung, aber die richtige Einstellung, um sie zu sammeln."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {whyMe.map((item, i) => {
          const Icon = icons[i % icons.length]
          return (
            <Reveal key={item.title} delay={i * 0.07} className="h-full">
              <TiltCard className="h-full rounded-2xl" max={6}>
              <article className="glass card-hover group relative h-full overflow-hidden rounded-2xl p-7 sm:p-8">
                <div className="pointer-events-none absolute -bottom-24 -left-10 size-56 rounded-full bg-violet/0 blur-3xl transition-colors duration-500 group-hover:bg-violet/15" />
                <div className="relative flex gap-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-line bg-gradient-to-br from-accent/15 to-violet/10 text-fg">
                    <Icon size={21} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="mb-2 text-lg font-medium">{item.title}</h3>
                    <p className="leading-relaxed text-muted">{item.text}</p>
                  </div>
                </div>
              </article>
              </TiltCard>
            </Reveal>
          )
        })}
      </div>
    </Section>
  )
}
