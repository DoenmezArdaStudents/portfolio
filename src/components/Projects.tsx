import { ArrowUpRight, ImageIcon } from 'lucide-react'
import { isPlaceholder, projects, type Project } from '../content/profile'
import { LiveEditor } from './LiveEditor'
import { GithubIcon, Reveal, Section, SectionHeader, T, linkOrNone } from './ui'
import { TiltCard } from './fx'

function ProjectVisual({ project, index }: { project: Project; index: number }) {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={`Screenshot von ${project.name}`}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
    )
  }
  // Platzhalter-Grafik: abstraktes Interface
  const hue = ['from-accent/25 to-violet/10', 'from-violet/25 to-accent/10', 'from-accent/20 to-cyan-400/10'][index % 3]
  return (
    <div className={`relative h-full w-full bg-gradient-to-br ${hue}`}>
      <div className="grid-bg absolute inset-0 opacity-70" />
      <div className="absolute inset-x-8 top-8 bottom-0 rounded-t-xl border border-b-0 border-white/10 bg-bg/70 p-4 transition-transform duration-700 group-hover:-translate-y-2">
        <div className="mb-4 flex gap-1.5">
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
        </div>
        <div className="space-y-2.5">
          <div className="h-2 w-2/5 rounded bg-white/15" />
          <div className="h-2 w-4/5 rounded bg-white/[0.07]" />
          <div className="h-2 w-3/5 rounded bg-white/[0.07]" />
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="h-10 rounded-md bg-accent/15" />
            <div className="h-10 rounded-md bg-white/[0.05]" />
            <div className="h-10 rounded-md bg-white/[0.05]" />
          </div>
        </div>
      </div>
      <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[11px] text-fg/70 backdrop-blur">
        <ImageIcon size={12} aria-hidden="true" /> Screenshot folgt
      </span>
    </div>
  )
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const github = linkOrNone(project.github)
  const demo = linkOrNone(project.demo)
  const draft = isPlaceholder(project.name)

  return (
    <article className="glass card-hover group flex h-full flex-col overflow-hidden rounded-3xl">
      <div className={`relative overflow-hidden border-b border-line ${projects.length >= 3 ? 'aspect-[16/10]' : 'aspect-[16/8]'}`}>
        <ProjectVisual project={project} index={index} />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold tracking-tight">
            <T>{project.name}</T>
          </h3>
          {draft && (
            <span className="shrink-0 rounded-full border border-dashed border-violet/40 px-2.5 py-0.5 text-[11px] text-violet">
              Platzhalter
            </span>
          )}
        </div>
        <p className="leading-relaxed text-muted">
          <T>{project.description}</T>
        </p>

        <dl className="mt-6 space-y-4 text-sm">
          <div>
            <dt className="mb-1 text-xs text-subtle">Meine Rolle</dt>
            <dd>
              <T>{project.role}</T>
            </dd>
          </div>
          {project.challenge && (
            <div>
              <dt className="mb-1 text-xs text-subtle">Herausforderung & Lösung</dt>
              <dd className="leading-relaxed">
                <T>{project.challenge}</T>
              </dd>
            </div>
          )}
        </dl>

        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Verwendete Technologien">
          {project.tech.map((t) => (
            <li key={t} className="rounded-md bg-white/[0.05] px-2.5 py-1 font-mono text-xs text-fg/80">
              <T>{t}</T>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap gap-2 pt-7">
          {github ? (
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-sm transition-colors hover:border-white/25 hover:bg-white/5"
            >
              <GithubIcon className="size-4" /> GitHub
            </a>
          ) : demo ? null : (
            <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-dashed border-line px-4 text-sm text-subtle">
              <GithubIcon className="size-4" /> GitHub-Link ergänzen
            </span>
          )}
          {demo && (
            <a
              href={demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-fg px-4 text-sm font-medium text-bg transition-colors hover:bg-white"
            >
              Live-Demo <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export function Projects() {
  return (
    <Section id="projects" className="border-t border-line">
      <SectionHeader
        id="projects-title"
        label="Projekte"
        title="Was ich bisher gebaut habe."
        intro="Eine Auswahl an Projekten aus Schule und Freizeit. Zu jedem Projekt: was es tut, welche Rolle ich hatte und was ich dabei gelernt habe."
      />
      <div className={`grid gap-6 md:grid-cols-2 ${projects.length >= 3 ? 'lg:grid-cols-3' : ''}`}>
        {projects.map((p, i) => (
          <Reveal key={p.name + i} delay={i * 0.08} className="h-full">
            <TiltCard className="h-full rounded-3xl" max={6}>
              <ProjectCard project={p} index={i} />
            </TiltCard>
          </Reveal>
        ))}
      </div>

      {/* Live-Editor: ein Projekt wird programmiert */}
      <Reveal className="mt-20">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h3 className="text-2xl font-semibold tracking-tight">Typischer Alltag</h3>
            <p className="mt-1 text-muted">Schritt für Schritt: Komponente schreiben, Test ergänzen, prüfen, bauen und committen.</p>
          </div>
          <p className="flex items-center gap-2 text-xs text-subtle">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-ok" />
            </span>
            Animierter Beispielcode
          </p>
        </div>
        <div className="relative overflow-hidden rounded-3xl border border-line bg-[#0b0b10] shadow-[0_30px_80px_-30px_rgb(109_155_255/0.35)]">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
          <LiveEditor className="relative block h-[560px] w-full sm:h-[500px]" />
        </div>
      </Reveal>
    </Section>
  )
}
