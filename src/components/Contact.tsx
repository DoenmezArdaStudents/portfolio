import { ArrowUpRight, Check, Copy, Mail, Phone, Send } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { contact, isPlaceholder } from '../content/profile'
import { BrandLogo, Eyebrow, Reveal, Section, SwapArrow, T, linkOrNone, prettyUrl } from './ui'
import { Magnetic, WordReveal } from './fx'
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
      <span className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-6 group-hover:scale-105">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="eyebrow block !text-[10px]">{label}</span>
        <span className="block truncate font-medium">
          <T>{shown}</T>
        </span>
      </span>
    </>
  )
  return (
    <li className="group relative flex items-center gap-2 border-b border-line py-3 transition-colors duration-500 hover:border-white/30">
      {href ? (
        <a
          href={href}
          className="flex min-w-0 flex-1 items-center gap-4 rounded-xl py-1.5"
          {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {inner}
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/10 text-subtle transition-all duration-500 group-hover:border-fg group-hover:bg-fg group-hover:text-bg">
            <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" aria-hidden="true" />
          </span>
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
    'w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-base text-fg placeholder:text-subtle/70 transition-[border-color,background-color,box-shadow] duration-300 hover:border-white/20 focus:border-accent/70 focus:bg-black/50 focus:shadow-[0_0_0_4px_rgb(var(--accent-rgb)/0.12)] focus:outline-none'

  return (
    <form onSubmit={onSubmit} className="frost edge relative rounded-[28px] p-6 sm:p-9" aria-labelledby="form-title">
      <h3 id="form-title" className="mb-8 text-2xl font-semibold tracking-[-0.035em]">
        Nachricht schreiben
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-muted">Name</span>
          <input name="name" required autoComplete="name" className={field} placeholder="Max Mustermann" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-muted">Unternehmen (optional)</span>
          <input name="company" autoComplete="organization" className={field} placeholder="Firma GmbH" />
        </label>
      </div>
      <label className="mt-4 block">
        <span className="mb-2 block text-sm text-muted">E-Mail</span>
        <input name="email" type="email" required autoComplete="email" className={field} placeholder="name@firma.at" />
      </label>
      <label className="mt-4 block">
        <span className="mb-2 block text-sm text-muted">Ihre Nachricht oder Projektidee</span>
        <textarea name="message" required rows={5} className={`${field} resize-y`} placeholder="Ich hätte eine Idee für ein Projekt …" />
      </label>
      <button type="submit" className="btn btn-primary group mt-8 w-full sm:w-auto">
        Nachricht senden
        <Send size={16} className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-0.5" aria-hidden="true" />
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
    <Section id="contact" className="overflow-hidden">
      <div aria-hidden="true" className="animate-aurora pointer-events-none absolute -bottom-1/4 left-1/2 -z-10 h-[700px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--accent-rgb)/0.09),transparent)]" />

      <Reveal y={10}>
        <Eyebrow index="07" label="Kontakt" className="mb-12 md:mb-16" />
      </Reveal>

      <h2 id="contact-title" className="display-xl max-w-[14ch] text-balance">
        <WordReveal text="Lassen Sie uns gemeinsam etwas entwickeln." accentLast stagger={0.07} />
      </h2>

      <Reveal delay={0.2} className="mt-12 flex flex-col gap-8 md:mt-16 md:flex-row md:items-end md:justify-between">
        <p className="max-w-lg text-lg leading-relaxed text-pretty text-muted">
          Sie haben eine Frage, eine interessante Idee oder suchen Unterstützung bei einem IT-Projekt? Ich freue mich auf Ihre Nachricht.
        </p>
        <Magnetic strength={0.2}>
          <a href={email ?? '#contact'} className="btn btn-primary group !min-h-16 !px-8 !text-base" data-cursor="Schreiben">
            <Mail size={18} aria-hidden="true" /> E-Mail schreiben
            <SwapArrow size={18} up />
          </a>
        </Magnetic>
      </Reveal>

      <div className="mt-20 grid gap-14 border-t border-line pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20">
        <Reveal delay={0.1}>
          <ul>
            <ContactRow icon={<BrandLogo brand="email" size={44} />} label="E-Mail" value={contact.email} href={email} action={<CopyButton text={contact.email} />} />
            <ContactRow icon={<BrandLogo brand="linkedin" size={44} />} label="LinkedIn" value={contact.linkedin} href={linkOrNone(contact.linkedin)} />
            <ContactRow icon={<BrandLogo brand="github" size={44} />} label="GitHub" value={contact.github} href={linkOrNone(contact.github)} />
            {contact.phone && <ContactRow icon={<Phone size={20} className="m-3" />} label="Telefon (optional)" value={contact.phone} href={phone} />}
          </ul>
        </Reveal>

        <Reveal delay={0.15}>
          <ContactForm />
        </Reveal>
      </div>
    </Section>
  )
}
