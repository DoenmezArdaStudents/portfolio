import { motion } from 'motion/react'
import { ArrowUp } from 'lucide-react'
import { contact, isPlaceholder, nav, profile } from '../content/profile'
import { BrandLogo, T, linkOrNone } from './ui'
import { LocalClock, Magnetic, ease } from './fx'

export function Footer() {
  const year = new Date().getFullYear()
  const socials = [
    { label: 'E-Mail', href: isPlaceholder(contact.email) ? undefined : `mailto:${contact.email}`, icon: <BrandLogo brand="email" size={40} /> },
    { label: 'LinkedIn', href: linkOrNone(contact.linkedin), icon: <BrandLogo brand="linkedin" size={40} /> },
    { label: 'GitHub', href: linkOrNone(contact.github), icon: <BrandLogo brand="github" size={40} /> },
  ]

  return (
    <footer className="relative overflow-hidden border-t border-line px-[var(--pad-x)] pt-20 pb-8">
      <div className="mx-auto max-w-[88rem]">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr_auto] md:gap-10">
          <div>
            <p className="text-lg font-medium tracking-tight">
              <T>{profile.name}</T>
            </p>
            <p className="mt-1 text-sm text-muted">
              {profile.school} – {profile.department}
            </p>
            <p className="mt-6 font-mono text-[11px] tracking-[0.14em] text-subtle uppercase">
              {profile.location} · <LocalClock />
            </p>
          </div>

          <nav aria-label="Footer-Navigation">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="link-line text-muted transition-colors hover:text-fg">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-start gap-6 md:flex-col md:items-end">
            <ul className="flex gap-2" aria-label="Kontaktmöglichkeiten">
              {socials.map((s) => (
                <li key={s.label}>
                  {s.href ? (
                    <a
                      href={s.href}
                      aria-label={s.label}
                      {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="grid size-11 place-items-center rounded-xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:-rotate-6"
                    >
                      {s.icon}
                    </a>
                  ) : (
                    <span title={`${s.label}: Platzhalter – in profile.ts ergänzen`} className="grid size-11 place-items-center opacity-40">
                      {s.icon}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <Magnetic strength={0.3} className="ml-auto md:ml-0">
              <a
                href="#top"
                aria-label="Nach oben"
                className="grid size-12 place-items-center rounded-full border border-white/15 transition-all duration-500 hover:border-accent hover:bg-accent hover:text-bg"
              >
                <ArrowUp size={18} aria-hidden="true" />
              </a>
            </Magnetic>
          </div>
        </div>

        {/* Große Wortmarke als Abschluss */}
        <div aria-hidden="true" className="mt-20 overflow-hidden select-none">
          <motion.p
            initial={{ y: '60%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease }}
            className="bg-gradient-to-b from-fg/90 to-fg/0 bg-clip-text pb-[0.04em] text-center text-[clamp(3rem,15.5vw,15rem)] leading-[0.85] font-semibold tracking-[-0.07em] whitespace-nowrap text-transparent"
          >
            {profile.name}
          </motion.p>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-subtle sm:flex-row">
          <p className="hidden sm:block">
            Tipp: <kbd className="rounded border border-line px-1.5 font-mono">Strg</kbd> / <kbd className="rounded border border-line px-1.5 font-mono">⌘</kbd> +{' '}
            <kbd className="rounded border border-line px-1.5 font-mono">K</kbd> öffnet die Schnellnavigation
          </p>
          <p>
            © {year} <T>{profile.name}</T>. Alle Rechte vorbehalten.
          </p>
          {/* TODO: Für eine öffentliche Website in Österreich ein Impressum (Offenlegung nach §25 MedienG) verlinken */}
          <a href="#impressum" className="link-line w-fit transition-colors hover:text-fg">
            Impressum
          </a>
        </div>
      </div>
    </footer>
  )
}
