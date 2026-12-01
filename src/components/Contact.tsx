import { ArrowUpRight, Check, Copy, Mail, Phone, Send } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { contact, isPlaceholder } from '../content/profile'
import { BrandLogo, Reveal, Section, T, linkOrNone, prettyUrl } from './ui'
import { toast } from './CommandPalette'

function ContactRow({
  icon,
  label,
  value,
  href,
  action,
}: {
  icon: ReactNode
  label: string
  value: string
  href?: string
  action?: ReactNode
}) {
  const shown = value.startsWith('http') ? prettyUrl(value) : value
  const inner = (
    <>
      <span className="transition-transform duration-300 group-hover:scale-105">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-subtle">{label}</span>
        <span className="block truncate font-medium">
          <T>{shown}</T>
        </span>
      </span>
    </>
  )
  return (
    <li className="glass card-hover group flex items-center gap-2 rounded-2xl p-2 pr-3">
      {href ? (
        <a
          href={href}
          className="flex min-w-0 flex-1 items-center gap-4 rounded-xl p-1.5"
          {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {inner}
          <ArrowUpRight size={17} className="text-subtle transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden="true" />
        </a>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-4 p-1">{inner}</div>
      )}
      {action}
    </li>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  if (isPlaceholder(text)) return null
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setCopied(true)
          toast('E-Mail-Adresse kopiert ✓')
          setTimeout(() => setCopied(false), 1800)
        } catch {
          /* Clipboard nicht verfügbar */
        }
      }}
      className="grid size-10 shrink-0 place-items-center rounded-lg text-subtle transition-colors hover:bg-white/5 hover:text-fg"
      aria-label={copied ? 'E-Mail-Adresse kopiert' : 'E-Mail-Adresse kopieren'}
    >
      {copied ? <Check size={16} className="text-ok" /> : <Copy size={16} />}
    </button>
  )
}

/**
 * Kontaktformular ohne Backend: Öffnet das E-Mail-Programm mit vorausgefüllter Nachricht.
 * Für echten Versand z. B. Formspree, Web3Forms oder eine eigene API anbinden
 * (siehe README).
 */
function ContactForm() {
  const [note, setNote] = useState<string | null>(null)
  const emailReady = !isPlaceholder(contact.email)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name') || '')
    const company = String(data.get('company') || '')
    const from = String(data.get('email') || '')
    const message = String(data.get('message') || '')
    if (!emailReady) {
      setNote('Hinweis: Die E-Mail-Adresse ist noch ein Platzhalter. Bitte in src/content/profile.ts eintragen.')
      return
    }
    const subject = `Anfrage über die Website von ${company || name}`
    const body = `${message}\n\n—\n${name}${company ? `\n${company}` : ''}\n${from}`
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setNote('Ihr E-Mail-Programm sollte sich jetzt mit der vorbereiteten Nachricht öffnen.')
  }

  const field =
    'w-full rounded-xl border border-line bg-bg/60 px-4 py-3 text-base text-fg placeholder:text-subtle/80 transition-colors focus:border-accent/60 focus:bg-bg focus:outline-none'

  return (
    <form onSubmit={onSubmit} className="glass rounded-3xl p-6 sm:p-8" aria-labelledby="form-title">
      <h3 id="form-title" className="mb-6 text-lg font-medium">
        Nachricht schreiben
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm text-muted">Name</span>
          <input name="name" required autoComplete="name" className={field} placeholder="Max Mustermann" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm text-muted">Unternehmen (optional)</span>
          <input name="company" autoComplete="organization" className={field} placeholder="Firma GmbH" />
        </label>
      </div>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm text-muted">E-Mail</span>
        <input name="email" type="email" required autoComplete="email" className={field} placeholder="name@firma.at" />
      </label>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm text-muted">Ihre Nachricht oder Projektidee</span>
        <textarea name="message" required rows={5} className={`${field} resize-y`} placeholder="Ich hätte eine Idee für ein Projekt …" />
      </label>
      <button
        type="submit"
        className="group mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-fg px-6 font-medium text-bg transition-all hover:bg-white hover:shadow-[0_0_0_4px_rgb(109_155_255/0.18)] sm:w-auto"
      >
        Nachricht senden
        <Send size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </button>
      <p role="status" aria-live="polite" className="mt-4 min-h-5 text-sm text-muted">
        {note}
      </p>
    </form>
  )
}

export function Contact() {
  const email = !isPlaceholder(contact.email) ? `mailto:${contact.email}` : undefined
  const phone = contact.phone && !isPlaceholder(contact.phone) ? `tel:${contact.phone.replace(/\s/g, '')}` : undefined

  return (
    <Section id="contact" className="overflow-hidden border-t border-line">
      <div className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-accent/[0.08] blur-[120px]" />
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <Reveal>
            <p className="mb-4 text-sm font-medium text-accent">Kontakt</p>
            <h2 id="contact-title" className="text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl">
              Lassen Sie uns gemeinsam etwas entwickeln.
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-pretty text-muted">
              Sie haben eine Frage, eine interessante Idee oder suchen Unterstützung bei einem IT-Projekt? Ich freue mich auf Ihre Nachricht.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <a
              href={email ?? '#contact'}
              className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-fg px-6 font-medium text-bg transition-all hover:bg-white hover:shadow-[0_0_0_4px_rgb(109_155_255/0.18),0_8px_30px_rgb(109_155_255/0.25)]"
            >
              <Mail size={17} aria-hidden="true" /> E-Mail schreiben
            </a>
          </Reveal>

          <Reveal delay={0.15}>
            <ul className="mt-10 space-y-3">
              <ContactRow icon={<BrandLogo brand="email" size={46} />} label="E-Mail" value={contact.email} href={email} action={<CopyButton text={contact.email} />} />
              <ContactRow icon={<BrandLogo brand="linkedin" size={46} />} label="LinkedIn" value={contact.linkedin} href={linkOrNone(contact.linkedin)} />
              <ContactRow icon={<BrandLogo brand="github" size={46} />} label="GitHub" value={contact.github} href={linkOrNone(contact.github)} />
              {contact.phone && <ContactRow icon={<Phone size={20} className="m-3" />} label="Telefon (optional)" value={contact.phone} href={phone} />}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </Section>
  )
}
