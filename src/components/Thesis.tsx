import { ArrowRight, Handshake, Lightbulb, ListChecks, Rocket, Sparkles, Code2, type LucideIcon } from 'lucide-react'
import { thesis } from '../content/profile'
import { Button, Reveal, Section } from './ui'

const pointIcons: LucideIcon[] = [Lightbulb, Code2, Sparkles, Handshake, ListChecks, Rocket]

export function Thesis() {
  return (
    <Section id="thesis" className="overflow-hidden border-t border-line">
      {/* Glow im Hintergrund – markiert diesen Abschnitt als Herzstück */}
      <div className="pointer-events-none absolute top-0 left-1/2 -z-10 h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-gradient-to-b from-accent/[0.10] via-violet/[0.06] to-transparent blur-[100px]" />

      <Reveal className="mx-auto mb-16 max-w-3xl text-center md:mb-20">
        <p className="mb-4 text-sm font-medium text-accent">Diplomarbeit</p>
        <h2 id="thesis-title" className="text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-6xl">
          <span className="text-gradient">{thesis.title}</span>
        </h2>
        <div className="mx-auto mt-7 max-w-2xl space-y-4 text-lg leading-relaxed text-pretty text-muted">
          {thesis.text.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>
        <p className="glass mx-auto mt-7 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-fg/90">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" /> Umsetzung im Team mit Mitschülern der HTL Leonding
        </p>
      </Reveal>

      {/* Was Unternehmen erwarten können */}
      <ul className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {thesis.points.map((p, i) => {
          const Icon = pointIcons[i % pointIcons.length]
          return (
            <li key={p.title} className="group relative bg-surface/95 p-7 transition-colors duration-300 hover:bg-raised">
              <Reveal delay={i * 0.05}>
                <Icon size={22} strokeWidth={1.6} className="mb-5 text-accent transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
                <h3 className="mb-2 font-medium">{p.title}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{p.text}</p>
              </Reveal>
            </li>
          )
        })}
      </ul>

      {/* Möglicher Ablauf */}
      <Reveal className="mt-20">
        <h3 className="mb-8 text-center text-sm font-medium text-subtle">So könnte unsere Zusammenarbeit aussehen</h3>
        <ol className="relative grid gap-6 md:grid-cols-5 md:gap-4">
          <div aria-hidden="true" className="absolute top-[15px] right-[10%] left-[10%] hidden h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent md:block" />
          {thesis.steps.map((s, i) => (
            <li key={s.title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
              <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full border border-accent/40 bg-bg font-mono text-xs text-accent shadow-[0_0_20px_rgb(109_155_255/0.25)]">
                {i + 1}
              </span>
              <div>
                <p className="font-medium md:mt-3">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>

      {/* Call-to-Action */}
      <Reveal className="mt-20">
        <div className="relative overflow-hidden rounded-3xl border border-accent/25 bg-gradient-to-br from-accent/[0.12] via-surface to-violet/[0.10] p-8 sm:p-12">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">Eine Idee im Kopf?</p>
              <p className="mt-2 text-xl text-muted sm:text-2xl">Lassen Sie uns darüber sprechen.</p>
            </div>
            <Button href="#contact" className="shrink-0">
              Zusammenarbeit besprechen
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
