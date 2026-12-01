import { Briefcase, Calendar, MapPin } from 'lucide-react'
import { experience } from '../content/profile'
import { T } from './ui'
import { TimelineList } from './Timeline'

const year = (period: string) => period.match(/\d{4}/)?.[0] ?? ''
const isCurrent = (period: string) => /seit|heute/i.test(period)

/** Spalte „Berufserfahrung“ im Abschnitt Werdegang */
export function ExperienceList() {
  return (
    <TimelineList
      items={experience.map((e, i) => ({
        key: e.company + i,
        year: year(e.period),
        current: isCurrent(e.period),
        content: (
          <>
            <p className="mb-2 flex items-center gap-2 text-sm text-muted">
              <Calendar size={14} aria-hidden="true" />
              <T>{e.period}</T>
            </p>
            <h4 className="pr-20 text-2xl font-semibold tracking-tight">{e.role}</h4>
            <p className="mt-1 flex items-center gap-2 text-fg/85">
              <Briefcase size={15} className="text-subtle" aria-hidden="true" /> {e.company}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-subtle">
              <MapPin size={14} aria-hidden="true" /> {e.location}
            </p>
            {e.learned.length > 0 && (
              <>
                <p className="mt-5 mb-2 text-xs text-subtle">Was ich gelernt habe</p>
                <ul className="flex flex-wrap gap-1.5">
                  {e.learned.map((l) => (
                    <li key={l} className="rounded-lg border border-line bg-white/[0.04] px-2.5 py-1 text-[13px]">
                      <T>{l}</T>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        ),
      }))}
    />
  )
}
