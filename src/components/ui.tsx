import { motion } from 'motion/react'
import type { ReactNode, SVGProps } from 'react'
import { isPlaceholder } from '../content/profile'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Magnetic, WordReveal, ease } from './fx'

/** Blendet Inhalte beim Scrollen sanft ein. */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 28,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

/** Text, der als Platzhalter markiert wird, solange er in [eckigen Klammern] steht. */
export function T({ children, className = '' }: { children: string; className?: string }) {
  const ph = isPlaceholder(children)
  return (
    <span className={`${ph ? 'ph' : ''} ${className}`} title={ph ? 'Platzhalter – in src/content/profile.ts ersetzen' : undefined}>
      {children}
    </span>
  )
}

/** Feine Linie, die sich beim Scrollen von links aufzieht. */
export function Rule({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.span
      aria-hidden="true"
      className={`block h-px origin-left bg-line ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 1.4, delay, ease }}
    />
  )
}

/** Kapitel-Markierung: (01) ── Label */
export function Eyebrow({ index, label, className = '' }: { index?: string; label: string; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {index && <span className="font-mono text-xs text-accent">({index})</span>}
      <span className="eyebrow">{label}</span>
      <Rule className="flex-1" delay={0.15} />
    </div>
  )
}

export function SectionHeader({
  label,
  title,
  intro,
  id,
  index,
  align = 'left',
}: {
  label: string
  title: ReactNode
  intro?: ReactNode
  id: string
  index?: string
  align?: 'left' | 'center'
}) {
  // Strings bekommen automatisch die Wort-Animation, letztes Wort als Serifen-Akzent
  return (
    <div className={`mb-14 md:mb-20 ${align === 'center' ? 'mx-auto max-w-4xl text-center' : ''}`}>
      <Reveal y={10}>
        <Eyebrow index={index} label={label} className="mb-8 md:mb-10" />
      </Reveal>
      <div className={align === 'left' ? 'grid items-end gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-16' : ''}>
        <h2 id={id} className="display-md text-balance text-fg">
          {typeof title === 'string' ? <WordReveal text={title} accentLast /> : title}
        </h2>
        {intro && (
          <Reveal delay={0.15}>
            <p className={`text-base leading-relaxed text-pretty text-muted sm:text-lg ${align === 'center' ? 'mx-auto mt-6 max-w-2xl' : 'max-w-md'}`}>
              {intro}
            </p>
          </Reveal>
        )}
      </div>
    </div>
  )
}

export function Section({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative overflow-x-clip px-[var(--pad-x)] py-28 md:py-40 ${className}`}>
      <div className="mx-auto max-w-[88rem]">{children}</div>
    </section>
  )
}

/** Pfeil, der beim Hover hinaus- und von links wieder hereinfliegt */
export function SwapArrow({ size = 17, up = false }: { size?: number; up?: boolean }) {
  const Icon = up ? ArrowUpRight : ArrowRight
  return (
    <span className="arrow-swap" aria-hidden="true">
      <Icon size={size} />
      <Icon size={size} />
    </span>
  )
}

type BtnProps = { href: string; children: ReactNode; variant?: 'primary' | 'ghost'; className?: string; external?: boolean }

export function Button({ href, children, variant = 'primary', className = '', external }: BtnProps) {
  return (
    <Magnetic strength={0.22} className="[&>a]:flex-1">
      <a
        href={href}
        className={`btn group ${variant === 'primary' ? 'btn-primary' : 'btn-ghost'} ${className}`}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    </Magnetic>
  )
}

/* Marken-Icons (Lucide liefert keine Logos mehr) */
export function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

export function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

/** Gibt eine Link-URL zurück oder `undefined`, wenn noch ein Platzhalter eingetragen ist. */
export const linkOrNone = (value?: string) => (value && !isPlaceholder(value) ? value : undefined)

/* ── Farbige Kontakt-Logos im App-Icon-Stil ─────────────────── */
type Brand = 'email' | 'linkedin' | 'github'

const brandTile: Record<Brand, string> = {
  email: 'bg-gradient-to-br from-[#e6ff8f] to-[#b9e82c] !text-bg shadow-[0_8px_24px_-8px_rgb(var(--accent-rgb)/0.55)]',
  linkedin: 'bg-gradient-to-br from-[#1a7fd8] to-[#0a66c2] shadow-[0_8px_24px_-8px_rgb(10_102_194/0.7)]',
  github: 'bg-gradient-to-br from-[#3a414a] to-[#16181d] ring-1 ring-white/15 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.8)]',
}

export function BrandLogo({ brand, size = 48 }: { brand: Brand; size?: number }) {
  const glyph = Math.round(size * 0.5)
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, borderRadius: size * 0.3 }}
      className={`relative grid shrink-0 place-items-center overflow-hidden text-white ${brandTile[brand]}`}
    >
      {/* feiner Glanz oben */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent" />
      {brand === 'email' && (
        <svg viewBox="0 0 24 24" width={glyph} height={glyph} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className="relative">
          <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </svg>
      )}
      {brand === 'linkedin' && (
        <svg viewBox="0 0 128 128" width={glyph} height={glyph} fill="currentColor" className="relative">
          <path d="M21.06 48.73h18.11V107H21.06zm9.06-29a10.5 10.5 0 11-10.5 10.49 10.5 10.5 0 0110.5-10.49M50.53 48.73h17.36v8h.24c2.42-4.58 8.32-9.41 17.13-9.41C103.6 47.28 107 59.35 107 75v32H88.89V78.65c0-6.75-.12-15.44-9.41-15.44s-10.87 7.36-10.87 15V107H50.53z" />
        </svg>
      )}
      {brand === 'github' && <GithubIcon className="relative" style={{ width: glyph + 2, height: glyph + 2 }} />}
    </span>
  )
}

/** Hübsche Anzeige einer URL: ohne https://www. und ohne Schrägstrich am Ende */
export const prettyUrl = (url: string) => {
  try {
    return decodeURIComponent(url).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  } catch {
    return url
  }
}
