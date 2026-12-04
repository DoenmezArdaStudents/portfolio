import { about, profile } from '../content/profile'
import { ImageReveal, Parallax, ScrollHighlight } from './fx'
import { Reveal, Section, SectionHeader, T } from './ui'

export function About() {
  const [lead, ...rest] = about.paragraphs
  return (
    <Section id="about">
      <SectionHeader id="about-title" index="01" label="Über mich" title={about.title} />

      <div className="grid gap-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-24">
        {/* Linke Spalte: Visual + Fakten (auf großen Screens mitlaufend) */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          {profile.photo ? (
            <ImageReveal className="mb-8 aspect-[4/5] w-full max-w-sm rounded-[28px]">
              <Parallax speed={0.06} className="h-[112%] w-full">
                <img src={profile.photo} alt={`Porträt von ${profile.name}`} loading="lazy" width={480} height={600} className="h-full w-full object-cover" />
              </Parallax>
            </ImageReveal>
          ) : (
            <ImageReveal className="relative mb-8 aspect-[5/4] w-full rounded-[28px] sm:aspect-[16/10] lg:aspect-[5/4]">
              <div aria-hidden="true" className="frost relative h-full w-full overflow-hidden rounded-[28px]">
                <div className="absolute -top-1/4 -right-1/4 h-full w-full rounded-full bg-[radial-gradient(closest-side,rgb(var(--accent-rgb)/0.22),transparent)]" />
                <div className="absolute -bottom-1/3 -left-1/4 h-full w-full rounded-full bg-[radial-gradient(closest-side,rgb(var(--violet-rgb)/0.2),transparent)]" />
                <div className="grid-bg absolute inset-0 opacity-60" />
                <Parallax speed={0.12} className="absolute inset-0 grid place-items-center">
                  <span className="text-outline-strong text-[clamp(8rem,22vw,17rem)] leading-none font-semibold tracking-[-0.08em]">{profile.initials}</span>
                </Parallax>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-fg/70 uppercase">{profile.location}</span>
                  <span className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">{profile.department}</span>
                </div>
              </div>
            </ImageReveal>
          )}

          <Reveal delay={0.1}>
            <dl className="border-t border-line">
              {about.facts.map((f) => (
                <div
                  key={f.label}
                  className="group flex items-baseline justify-between gap-6 border-b border-line py-4 transition-colors duration-300 hover:border-white/25"
                >
                  <dt className="eyebrow !text-[10.5px] transition-colors group-hover:text-accent">{f.label}</dt>
                  <dd className="text-right font-medium transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-1">
                    <T>{f.value}</T>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* Rechte Spalte: Text */}
        <div>
          <ScrollHighlight text={lead} className="text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.18] font-medium tracking-[-0.035em] text-pretty text-fg" />
          <div className="mt-14 grid gap-8 border-t border-line pt-10 md:grid-cols-2 md:gap-10">
            {rest.map((p, i) => (
              <Reveal key={i} delay={0.08 * i}>
                <span className="mb-4 block font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-[17px] leading-relaxed text-pretty text-muted">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}
