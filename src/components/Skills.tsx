import { motion } from 'motion/react'
import { Database } from 'lucide-react'
import { practices, skillGroups, type Skill } from '../content/profile'
import { logos } from './logos'
import { Reveal, Section, SectionHeader, T } from './ui'
import { ease, trackSpotlight } from './fx'

/** Eine Logo-Kachel mit Namen, Lichtkegel und sanftem Anheben beim Hover. */
function SkillTile({ skill, i }: { skill: Skill; i: number }) {
  const src = skill.logo ? logos[skill.logo] : undefined
  return (
    <motion.li
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8, delay: i * 0.04, ease }}
    >
      <div
        onPointerMove={trackSpotlight}
        className="spotlight edge group relative flex aspect-square flex-col items-center justify-center gap-3 rounded-[22px] bg-white/[0.025] p-3 transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:bg-white/[0.05]"
      >
        {src ? (
          <img
            src={src}
            alt=""
            aria-hidden="true"
            loading="lazy"
            draggable={false}
            className="relative z-[1] size-10 object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 sm:size-12"
          />
        ) : (
          <Database size={40} strokeWidth={1.5} className="relative z-[1] text-[#7fb2e0] transition-transform duration-500 group-hover:scale-110" aria-hidden="true" />
        )}
        <span className="relative z-[1] text-center text-[11.5px] leading-tight text-muted transition-colors duration-300 group-hover:text-fg sm:text-xs">
          {skill.name}
        </span>
      </div>
    </motion.li>
  )
}

export function Skills() {
  return (
    <Section id="skills">
      {/* Atmosphärisches Licht */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/4 -z-10 mx-auto h-[520px] max-w-6xl">
        <div className="absolute top-0 left-[5%] h-80 w-[45%] rounded-full bg-violet/[0.12] blur-[120px]" />
        <div className="absolute right-[5%] bottom-0 h-80 w-[40%] rounded-full bg-accent/[0.06] blur-[120px]" />
      </div>

      <SectionHeader
        id="skills-title"
        index="02"
        label="Technische Fähigkeiten"
        title="Womit ich arbeite."
        intro="Technologien, mit denen ich in der Schule und in eigenen Projekten gearbeitet habe. Bewusst ohne Prozentbalken: Was ich kann, zeigen meine Projekte."
      />

      <div className="space-y-px">
        {skillGroups.map((group) => (
          <div key={group.title} className="grid gap-8 border-t border-line py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-16 lg:py-14">
            <Reveal className="flex items-baseline justify-between gap-4 lg:flex-col lg:justify-start">
              <h3 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">{group.title}</h3>
              <span className="font-mono text-xs text-subtle">
                <span className="text-accent">{String(group.items.length).padStart(2, '0')}</span> Einträge
              </span>
            </Reveal>
            <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 md:grid-cols-5" aria-label={group.title}>
              {group.items.map((s, i) => (
                <SkillTile key={s.name} skill={s} i={i} />
              ))}
            </ul>
          </div>
        ))}

        <div className="grid gap-8 border-y border-line py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-16 lg:py-14">
          <Reveal>
            <h3 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Arbeitsweisen</h3>
          </Reveal>
          <Reveal delay={0.08}>
            <ul className="flex flex-wrap gap-2.5">
              {practices.map((p) => (
                <li key={p} className="chip !px-5 !py-3 !text-[15px]">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                  <T>{p}</T>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </Section>
  )
}
