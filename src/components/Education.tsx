import { Calendar, MapPin } from 'lucide-react'
import { education } from '../content/profile'
import { Section, SectionHeader, T } from './ui'
import { Timeline } from './Timeline'

export function Education() {
  return (
    <Section id="education" className="border-t border-line">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        {/* Überschrift bleibt beim Scrollen durch die Zeitleiste stehen */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeader id="education-title" label="Ausbildung" title="Mein Weg bisher." />
        </div>

        <Timeline
          items={education.map((e, i) => ({
            key: e.school + i,
            content: (
              <>
                <p className="mb-2 flex items-center gap-2 text-sm text-muted">
                  <Calendar size={14} aria-hidden="true" />
                  <T>{e.period}</T>
                </p>
                <h3 className="text-2xl font-semibold tracking-tight">{e.school}</h3>
                <p className="mt-1 text-lg text-fg/85">{e.program}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-subtle">
                  <MapPin size={14} aria-hidden="true" /> {e.location}
                </p>

                {e.focus.length > 0 && (
                  <div className="glass mt-6 rounded-2xl p-5">
                    <p className="mb-3 text-xs text-subtle">Schwerpunkte</p>
                    <ul className="flex flex-wrap gap-2">
                      {e.focus.map((f) => (
                        <li key={f} className="rounded-lg border border-line bg-white/[0.03] px-3 py-1.5 text-sm">
                          <T>{f}</T>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {e.note && (
                  <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-ok/25 bg-ok/[0.08] px-3 py-1 text-sm text-ok">
                    <span className="size-1.5 rounded-full bg-ok" /> {e.note}
                  </p>
                )}
              </>
            ),
          }))}
        />
      </div>
    </Section>
  )
}
