import { Briefcase, Calendar, MapPin } from 'lucide-react'
import { experience } from '../content/profile'
import { T } from './ui'
import { PinnedTimeline } from './Timeline'

const year = (period: string) => period.match(/\d{4}/)?.[0] ?? ''

export function Experience() {
  return (
    <PinnedTimeline
      id="experience"
      label="Berufserfahrung"
      title="Erste Schritte im Job."
      items={experience.map((e, i) => ({
        key: e.company + i,
        year: year(e.period),
        short: e.company,
        content: (
          <>
            <p className="mb-3 flex items-center gap-2 text-sm text-muted">
              <Calendar size={14} aria-hidden="true" />
              <T>{e.period}</T>
            </p>
            <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">{e.role}</h3>
            <p className="mt-2 flex items-center gap-2 text-lg text-fg/85">
              <Briefcase size={16} className="text-subtle" aria-hidden="true" /> {e.company}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-subtle">
              <MapPin size={14} aria-hidden="true" /> {e.location}
            </p>
            {e.learned.length > 0 && (
              <div className="mt-7">
                <p className="mb-3 text-xs text-subtle">Was ich gelernt habe</p>
                <ul className="flex flex-wrap gap-2">
                  {e.learned.map((l) => (
                    <li key={l} className="rounded-lg border border-line bg-white/[0.04] px-3 py-1.5 text-sm">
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
  )
}
