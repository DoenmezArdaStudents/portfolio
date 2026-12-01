import { Calendar, MapPin } from 'lucide-react'
import { education } from '../content/profile'
import { T } from './ui'
import { Pills, TimelineList } from './Timeline'

const year = (period: string) => period.match(/\d{4}/)?.[0] ?? ''
const isCurrent = (period: string) => /seit|heute/i.test(period)

/** Kleiner Fortschritts-Indikator, z. B. 4. Jahrgang von 5 */
function Progress({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div className="mt-5" aria-label={`${label} von ${total}`}>
      <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-subtle">
        <span>{label}</span>
        <span>
          {current} / {total}
        </span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i < current ? 'bg-gradient-to-r from-accent to-violet' : 'bg-white/[0.08]'}`} />
        ))}
      </div>
    </div>
  )
}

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
            {e.description && <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">{e.description}</p>}
            {e.focus.length > 0 && (
              <div className="mt-4">
                <Pills items={e.focus} label="Schwerpunkte" />
              </div>
            )}
            {e.progress && <Progress {...e.progress} />}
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
