import { motion } from 'motion/react'
import type { ReactNode, SVGProps } from 'react'
import { isPlaceholder } from '../content/profile'
import { Magnetic, WordReveal } from './fx'

/** Blendet Inhalte beim Scrollen sanft ein. */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 18,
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
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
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

export function SectionHeader({
  label,
  title,
  intro,
  id,
  align = 'left',
}: {
  label: string
  title: ReactNode
  intro?: ReactNode
  id: string
  align?: 'left' | 'center'
}) {
  return (
    <Reveal className={`mb-12 max-w-2xl md:mb-16 ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      <p className="mb-4 text-sm font-medium text-accent">{label}</p>
      <h2 id={id} className="text-4xl font-semibold tracking-[-0.03em] text-balance text-fg sm:text-5xl">
        {typeof title === 'string' ? <WordReveal text={title} /> : title}
      </h2>
      {intro && <p className="mt-5 text-lg leading-relaxed text-pretty text-muted">{intro}</p>}
    </Reveal>
  )
}

export function Section({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative px-5 py-24 sm:px-8 md:py-32 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  )
}

type BtnProps = { href: string; children: ReactNode; variant?: 'primary' | 'ghost'; className?: string; external?: boolean }

export function Button({ href, children, variant = 'primary', className = '', external }: BtnProps) {
  const base =
    'group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium transition-all duration-300'
  const styles =
    variant === 'primary'
      ? 'bg-fg text-bg hover:bg-white hover:shadow-[0_0_0_4px_rgb(109_155_255/0.18),0_8px_30px_rgb(109_155_255/0.25)]'
      : 'glass text-fg hover:border-white/20 hover:bg-white/[0.06]'
  return (
    <Magnetic strength={0.25} className="[&>a]:flex-1">
      <a
        href={href}
        className={`${base} ${styles} ${className}`}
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
  email: 'bg-gradient-to-br from-[#6d9bff] to-[#9b6bff] shadow-[0_8px_24px_-8px_rgb(124_120_255/0.7)]',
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
