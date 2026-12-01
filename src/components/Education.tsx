import { Calendar, MapPin } from 'lucide-react'
import { education } from '../content/profile'
import { Reveal, Section, SectionHeader, T } from './ui'

export function Education() {
  return (
    <Section id="education" className="border-t border-line">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <SectionHeader id="education-title" label="Ausbildung" title="Mein Weg bisher." />

        <ol className="relative border-l border-line pl-8 sm:pl-10">
          {education.map((e, i) => (
            <li key={e.school + i} className="relative pb-14 last:pb-4">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[calc(2rem+5px)] size-[9px] rounded-full bg-accent shadow-[0_0_0_4px_var(--color-bg),0_0_16px_rgb(109_155_255/0.8)] sm:-left-[calc(2.5rem+5px)]"
              />
              <Reveal>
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
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
