import { about } from '../content/profile'
import { Reveal, Section, SectionHeader, T } from './ui'

export function About() {
  return (
    <Section id="about">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeader id="about-title" label="Über mich" title={about.title} />
          <Reveal delay={0.1}>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
              {about.facts.map((f) => (
                <div key={f.label} className="bg-surface p-5">
                  <dt className="text-xs text-subtle">{f.label}</dt>
                  <dd className="mt-1.5 font-medium">
                    <T>{f.value}</T>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="space-y-6 lg:pt-14">
          {about.paragraphs.map((p, i) => (
            <Reveal key={i} delay={0.05 * i}>
              <p className={`leading-relaxed text-pretty ${i === 0 ? 'text-xl text-fg sm:text-2xl sm:leading-snug' : 'text-lg text-muted'}`}>
                {p}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}
