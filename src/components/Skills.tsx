import { Database } from 'lucide-react'
import { practices, skillGroups, type Skill } from '../content/profile'
import { logos } from './logos'
import { Reveal, Section, SectionHeader, T } from './ui'
import { TiltCard } from './fx'

/** Eine Logo-Kachel. Der Name erscheint beim Hover/Fokus als Tooltip. */
function SkillTile({ skill }: { skill: Skill }) {
  const src = skill.logo ? logos[skill.logo] : undefined
  return (
    <li className="group relative">
      <div
        tabIndex={0}
        aria-label={skill.name}
        className="grid size-[68px] place-items-center rounded-[22px] transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:bg-white/[0.07] focus-visible:-translate-y-1 focus-visible:bg-white/[0.07] sm:size-[76px] sm:rounded-[24px]"
      >
        {src ? (
          <img src={src} alt="" aria-hidden="true" className="size-[46px] object-contain drop-shadow-[0_6px_14px_rgb(0_0_0/0.35)] transition-transform duration-300 group-hover:scale-105 sm:size-[52px]" draggable={false} />
        ) : (
          <Database size={44} strokeWidth={1.5} className="text-[#7fb2e0]" aria-hidden="true" />
        )}
      </div>
      <span
        role="tooltip"
        className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 translate-y-1 rounded-md border border-line bg-raised px-2.5 py-1 text-xs whitespace-nowrap text-fg opacity-0 shadow-lg transition-all duration-200 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
      >
        {skill.name}
      </span>
    </li>
  )
}

export function Skills() {
  return (
    <Section id="skills" className="border-t border-line">
      <SectionHeader
        id="skills-title"
        label="Technische Fähigkeiten"
        title="Womit ich arbeite."
        intro="Technologien, mit denen ich in der Schule und in eigenen Projekten gearbeitet habe. Bewusst ohne Prozentbalken: Was ich kann, zeigen meine Projekte."
      />

      {/* Farbige Lichtflächen hinter den Glaskarten */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 mx-auto h-[420px] max-w-5xl">
        <div className="absolute top-0 left-[5%] h-72 w-[45%] rounded-full bg-accent/25 blur-[110px]" />
        <div className="absolute right-[5%] bottom-0 h-72 w-[45%] rounded-full bg-violet/25 blur-[110px]" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {skillGroups.map((group, i) => (
          <Reveal key={group.title} delay={(i % 2) * 0.08} className="h-full">
            <TiltCard className="h-full rounded-[32px]" max={4}>
            <article className="frost h-full rounded-[32px] p-7 sm:p-9">
              <h3 className="mb-7 text-xs font-medium tracking-[0.22em] text-muted uppercase">{group.title}</h3>
              <ul className="flex flex-wrap gap-2 sm:gap-3" aria-label={group.title}>
                {group.items.map((s) => (
                  <SkillTile key={s.name} skill={s} />
                ))}
              </ul>
            </article>
            </TiltCard>
          </Reveal>
        ))}

        <Reveal delay={0.08} className="h-full">
          <article className="frost h-full rounded-[32px] p-7 sm:p-9">
            <h3 className="mb-7 text-xs font-medium tracking-[0.22em] text-muted uppercase">Arbeitsweisen</h3>
            <ul className="flex flex-wrap gap-2">
              {practices.map((p) => (
                <li key={p} className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm text-fg/90">
                  <T>{p}</T>
                </li>
              ))}
            </ul>
          </article>
        </Reveal>
      </div>
    </Section>
  )
}
