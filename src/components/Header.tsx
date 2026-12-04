import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Search } from 'lucide-react'
import { openPalette } from './CommandPalette'
import { useEffect, useState } from 'react'
import { contact, isPlaceholder, nav, profile } from '../content/profile'
import { LocalClock, ease, easeCine, useIntroDone } from './fx'
import { SwapArrow, T, linkOrNone } from './ui'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>('')
  const ready = useIntroDone()
  const { scrollY } = useScroll()

  // Intelligente Leiste: beim Runterscrollen ausblenden, beim Hochscrollen sofort zurück
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 24)
    if (y < 200) setHidden(false)
    else if (y > prev + 6) setHidden(true)
    else if (y < prev - 6) setHidden(false)
  })

  // Aktiven Abschnitt in der Navigation hervorheben
  useEffect(() => {
    const sections = nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[]
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const socials = [
    { label: 'E-Mail', href: isPlaceholder(contact.email) ? undefined : `mailto:${contact.email}` },
    { label: 'LinkedIn', href: linkOrNone(contact.linkedin) },
    { label: 'GitHub', href: linkOrNone(contact.github) },
  ].filter((s) => s.href)

  return (
    <>
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: hidden && !open ? -110 : ready ? 0 : -100, opacity: ready ? 1 : 0 }}
      transition={{ duration: 0.7, ease, delay: ready && !scrolled ? 0.9 : 0 }}
    >
      <a
        href="#main"
        className="sr-only rounded-md bg-fg px-4 py-2 text-bg focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        Zum Inhalt springen
      </a>
      <div className="mx-auto flex h-20 max-w-[92rem] items-center justify-between gap-4 px-[var(--pad-x)]">
        <a href="#top" className="group relative z-10 flex items-center gap-3" aria-label="Zum Seitenanfang">
          <span className="relative grid size-10 place-items-center overflow-hidden rounded-full border border-white/15 bg-white/[0.04] font-mono text-[11px] font-medium backdrop-blur-xl transition-colors duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-bg">
            {profile.initials}
          </span>
          <span className="hidden leading-tight sm:block">
            <T className="block text-[14px] font-medium tracking-tight whitespace-nowrap">{profile.name}</T>
            <span className="block font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
              Linz · <LocalClock />
            </span>
          </span>
        </a>

        <nav
          aria-label="Hauptnavigation"
          className={`absolute left-1/2 hidden -translate-x-1/2 rounded-full border p-1 transition-all duration-500 lg:block ${
            scrolled ? 'border-white/10 bg-bg/60 shadow-[0_10px_40px_-10px_rgb(0_0_0/0.8)] backdrop-blur-2xl' : 'border-white/[0.06] bg-white/[0.02] backdrop-blur-md'
          }`}
        >
          <ul className="flex items-center">
            {nav.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={active === item.id ? 'true' : undefined}
                  className={`relative block rounded-full px-4 py-2 text-[13px] whitespace-nowrap transition-colors duration-300 ${
                    active === item.id ? 'text-bg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {active === item.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-fg"
                      transition={{ type: 'spring', bounce: 0.18, duration: 0.6 }}
                    />
                  )}
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="relative z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={openPalette}
            aria-label="Befehlspalette öffnen (Strg oder Cmd + K)"
            className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] pr-2.5 pl-3.5 text-sm text-muted backdrop-blur-xl transition-colors duration-300 hover:border-white/30 hover:text-fg"
          >
            <Search size={15} aria-hidden="true" />
            <kbd className="hidden rounded border border-white/10 px-1.5 font-mono text-[10px] text-subtle sm:inline">⌘K</kbd>
          </button>
          <a href="#contact" className="btn btn-primary group hidden !min-h-10 !px-4 !text-[13px] xl:inline-flex">
            Kontakt aufnehmen
            <SwapArrow size={14} />
          </a>

          <button
            type="button"
            className="relative grid size-11 place-items-center rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-xl lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span
                className={`absolute left-0 block h-[1.5px] w-5 bg-fg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  open ? 'top-[5px] rotate-45' : 'top-0'
                }`}
              />
              <span
                className={`absolute left-0 block h-[1.5px] w-5 bg-fg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  open ? 'top-[5px] -rotate-45' : 'top-[10px]'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

    </motion.header>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile Navigation"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: easeCine }}
            className="fixed inset-0 z-[45] flex flex-col justify-between overflow-y-auto bg-bg px-[var(--pad-x)] pt-28 pb-10 lg:hidden"
          >
            <div className="pointer-events-none absolute -right-1/3 -bottom-1/4 h-[60vh] w-[90vw] rounded-full bg-accent/[0.07] blur-[100px]" />
            <ul className="relative flex flex-col">
              {nav.map((item, i) => (
                <li key={item.id} className="overflow-hidden border-b border-line">
                  <motion.a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '100%' }}
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.05, ease }}
                    className={`flex items-baseline gap-4 py-4 text-[2.4rem] leading-none font-semibold tracking-[-0.045em] sm:text-5xl ${
                      active === item.id ? 'text-accent' : 'text-fg'
                    }`}
                  >
                    <span className="font-mono text-xs font-normal tracking-normal text-subtle">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.45 }}
              className="relative mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted"
            >
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className="link-line"
                  {...(s.href!.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {s.label}
                </a>
              ))}
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
