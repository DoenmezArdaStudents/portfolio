import { contact, isPlaceholder, nav, profile } from '../content/profile'
import { BrandLogo, T, linkOrNone } from './ui'

export function Footer() {
  const year = new Date().getFullYear()
  const socials = [
    { label: 'E-Mail', href: isPlaceholder(contact.email) ? undefined : `mailto:${contact.email}`, icon: <BrandLogo brand="email" size={40} /> },
    { label: 'LinkedIn', href: linkOrNone(contact.linkedin), icon: <BrandLogo brand="linkedin" size={40} /> },
    { label: 'GitHub', href: linkOrNone(contact.github), icon: <BrandLogo brand="github" size={40} /> },
  ]

  return (
    <footer className="border-t border-line px-5 pt-16 pb-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div>
            <p className="text-lg font-medium tracking-tight">
              <T>{profile.name}</T>
            </p>
            <p className="mt-1 text-sm text-muted">
              {profile.school} – {profile.department}
            </p>
          </div>

          <nav aria-label="Footer-Navigation">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2.5 text-sm sm:grid-cols-3">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="text-muted transition-colors hover:text-fg">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="flex gap-2" aria-label="Kontaktmöglichkeiten">
            {socials.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a
                    href={s.href}
                    aria-label={s.label}
                    {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="grid size-11 place-items-center rounded-xl transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    {s.icon}
                  </a>
                ) : (
                  <span
                    title={`${s.label}: Platzhalter – in profile.ts ergänzen`}
                    className="grid size-11 place-items-center opacity-40"
                  >
                    {s.icon}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-subtle sm:flex-row">
          <p className="hidden sm:block">
            Tipp: <kbd className="rounded border border-line px-1.5 font-mono">Strg</kbd> / <kbd className="rounded border border-line px-1.5 font-mono">⌘</kbd> +{' '}
            <kbd className="rounded border border-line px-1.5 font-mono">K</kbd> öffnet die Schnellnavigation
          </p>
          <p>
            © {year} <T>{profile.name}</T>. Alle Rechte vorbehalten.
          </p>
          {/* TODO: Für eine öffentliche Website in Österreich ein Impressum (Offenlegung nach §25 MedienG) verlinken */}
          <a href="#impressum" className="transition-colors hover:text-fg">
            Impressum
          </a>
        </div>
      </div>
    </footer>
  )
}
