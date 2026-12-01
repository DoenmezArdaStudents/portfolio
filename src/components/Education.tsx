import { Calendar, MapPin } from 'lucide-react'
import { education } from '../content/profile'
import { T } from './ui'
import { TimelineList } from './Timeline'

const year = (period: string) => period.match(/\d{4}/)?.[0] ?? ''
const isCurrent = (period: string) => /seit|heute/i.test(period)

/** Spalte „Ausbildung“ im Abschnitt Werdegang */
export function EducationList() {
  return (
    <TimelineList
      items={education.map((e, i) => ({
        key: e.school + i,
        year: year(e.period),
        current: isCurrent(e.period),
        content: (
          <>
            <p className="mb-2 flex items-center gap-2 text-sm text-muted">
              <Calendar size={14} aria-hidden="true" />
              <T>{e.period}</T>
            </p>
            <h4 className="pr-20 text-2xl font-semibold tracking-tight">{e.school}</h4>
            <p className="mt-1 text-fg/85">{e.program}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-subtle">
              <MapPin size={14} aria-hidden="true" /> {e.location}
            </p>
            {e.focus.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Schwerpunkte">
                {e.focus.map((f) => (
                  <li key={f} className="rounded-lg border border-line bg-white/[0.04] px-2.5 py-1 text-[13px]">
                    <T>{f}</T>
                  </li>
                ))}
              </ul>
            )}
            {e.note && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-ok/25 bg-ok/[0.08] px-3 py-1 text-sm text-ok">
                <span className="size-1.5 rounded-full bg-ok" /> {e.note}
              </p>
            )}
          </>
        ),
      }))}
    />
  )
}
