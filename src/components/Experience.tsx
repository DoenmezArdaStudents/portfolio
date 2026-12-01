import { Briefcase, Calendar, MapPin } from 'lucide-react'
import { experience } from '../content/profile'
import { Section, SectionHeader, T } from './ui'
import { Timeline } from './Timeline'

export function Experience() {
  return (
    <Section id="experience" className="border-t border-line">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        {/* Überschrift bleibt beim Scrollen durch die Zeitleiste stehen */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeader id="experience-title" label="Berufserfahrung" title="Erste Schritte im Job." />
        </div>

        <Timeline
          items={experience.map((e, i) => ({
            key: e.company + i,
            content: (
              <>
                <p className="mb-2 flex items-center gap-2 text-sm text-muted">
                  <Calendar size={14} aria-hidden="true" />
                  <T>{e.period}</T>
                </p>
                <h3 className="text-2xl font-semibold tracking-tight">{e.role}</h3>
                <p className="mt-1 flex items-center gap-2 text-lg text-fg/85">
                  <Briefcase size={16} className="text-subtle" aria-hidden="true" /> {e.company}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-subtle">
                  <MapPin size={14} aria-hidden="true" /> {e.location}
                </p>

                {e.learned.length > 0 && (
                  <div className="glass mt-6 rounded-2xl p-5">
                    <p className="mb-3 text-xs text-subtle">Was ich gelernt habe</p>
                    <ul className="flex flex-wrap gap-2">
                      {e.learned.map((l) => (
                        <li key={l} className="rounded-lg border border-line bg-white/[0.03] px-3 py-1.5 text-sm">
                          <T>{l}</T>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ),
          }))}
        />
      </div>
    </Section>
  )
}
