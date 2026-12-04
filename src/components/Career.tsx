import { Briefcase, GraduationCap, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { education, experience } from '../content/profile'
import { EducationList } from './Education'
import { ExperienceList } from './Experience'
import { Reveal, Section, SectionHeader } from './ui'

function Column({ id, icon: Icon, title, count, children }: { id: string; icon: LucideIcon; title: string; count: number; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-24">
      <Reveal className="mb-8 flex items-center gap-4 border-b border-line pb-6">
        <span className="grid size-11 place-items-center rounded-full border border-white/10 bg-white/[0.04]">
          <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h3 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">{title}</h3>
        <span className="ml-auto font-mono text-xs tracking-tight text-subtle" aria-label={`${count} Einträge`}>
          <span className="text-accent">//</span> {String(count).padStart(2, '0')}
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
      <div className="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--violet-rgb)/0.1),transparent)]" />

      <SectionHeader id="werdegang-title" index="06" label="Werdegang" title="Schule und Job auf einen Blick." />

      <div className="grid items-start gap-20 lg:grid-cols-2 lg:gap-14">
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
