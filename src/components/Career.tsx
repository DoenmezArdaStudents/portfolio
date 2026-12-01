import { Briefcase, GraduationCap, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { education, experience } from '../content/profile'
import { EducationList } from './Education'
import { ExperienceList } from './Experience'
import { WordReveal } from './fx'
import { Reveal, Section } from './ui'

function Column({ id, icon: Icon, title, count, children }: { id: string; icon: LucideIcon; title: string; count: number; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-24">
      <Reveal className="mb-6 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl border border-line bg-gradient-to-br from-accent/20 to-violet/10">
          <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        <span className="ml-auto font-mono text-xs tracking-tight text-subtle" aria-label={`${count} Einträge`}>
          <span className="text-accent/70">//</span> {String(count).padStart(2, '0')}
        </span>
      </Reveal>
      {children}
    </div>
  )
}

/** Ausbildung und Berufserfahrung nebeneinander (mobil untereinander) – alles auf einen Blick. */
export function Career() {
  return (
    <Section id="werdegang" className="border-t border-line">
      <div className="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-[120px]" />

      {/* Eyebrow + Überschrift als geschlossene Einheit */}
      <Reveal className="mb-12 max-w-2xl md:mb-16">
        <p className="mb-2 text-sm font-medium text-accent">Werdegang</p>
        <h2 id="werdegang-title" className="text-4xl font-semibold tracking-[-0.03em] text-balance text-fg sm:text-5xl">
          <WordReveal text="Schule und Job auf einen Blick." />
        </h2>
      </Reveal>

      <div className="grid items-start gap-14 lg:grid-cols-2 lg:gap-10">
        <Column id="education" icon={GraduationCap} title="Ausbildung" count={education.length}>
          <EducationList />
        </Column>
        <Column id="experience" icon={Briefcase} title="Berufserfahrung" count={experience.length}>
          <ExperienceList delayOffset={1} />
        </Column>
      </div>
    </Section>
  )
}
