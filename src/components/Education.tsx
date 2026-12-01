import { Calendar, MapPin } from 'lucide-react'
import { education } from '../content/profile'
import { T } from './ui'
import { PinnedTimeline } from './Timeline'

const year = (period: string) => period.match(/\d{4}/)?.[0] ?? ''

export function Education() {
  return (
    <PinnedTimeline
      id="education"
      label="Ausbildung"
      title="Mein Weg bisher."
      items={education.map((e, i) => ({
        key: e.school + i,
        year: year(e.period),
        short: e.school,
        content: (
          <>
            <p className="mb-3 flex items-center gap-2 text-sm text-muted">
              <Calendar size={14} aria-hidden="true" />
              <T>{e.period}</T>
            </p>
            <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">{e.school}</h3>
            <p className="mt-2 text-lg text-fg/85">{e.program}</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-subtle">
              <MapPin size={14} aria-hidden="true" /> {e.location}
            </p>
            {e.focus.length > 0 && (
              <div className="mt-7">
                <p className="mb-3 text-xs text-subtle">Schwerpunkte</p>
                <ul className="flex flex-wrap gap-2">
                  {e.focus.map((f) => (
                    <li key={f} className="rounded-lg border border-line bg-white/[0.04] px-3 py-1.5 text-sm">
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
  )
}
