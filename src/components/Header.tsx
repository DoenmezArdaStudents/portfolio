import { AnimatePresence, motion } from 'motion/react'
import { Menu, Search, X } from 'lucide-react'
import { openPalette } from './CommandPalette'
import { useEffect, useState } from 'react'
import { nav, profile } from '../content/profile'
import { T } from './ui'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open ? 'border-b border-line bg-bg/75 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <a
        href="#main"
        className="sr-only rounded-md bg-fg px-4 py-2 text-bg focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Zum Inhalt springen
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5 font-medium tracking-tight" aria-label="Zum Seitenanfang">
          <span className="grid size-8 place-items-center rounded-lg border border-line bg-raised font-mono text-xs text-accent">
            {'</>'}
          </span>
          <T className="text-[15px] whitespace-nowrap">{profile.name}</T>
        </a>

        <nav aria-label="Hauptnavigation" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={active === item.id ? 'true' : undefined}
                  className={`relative rounded-full whitespace-nowrap px-3.5 py-2 text-sm transition-colors ${
                    active === item.id ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {active === item.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-white/[0.07]"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={openPalette}
          aria-label="Befehlspalette öffnen (Strg oder Cmd + K)"
          className="group flex h-9 items-center gap-2 rounded-full border border-line bg-white/[0.03] pr-2 pl-3 text-sm text-muted transition-colors hover:border-accent/40 hover:text-fg"
        >
          <Search size={15} aria-hidden="true" />
          <kbd className="hidden rounded border border-line px-1.5 font-mono text-[11px] text-subtle sm:inline">⌘K</kbd>
        </button>
        <a
          href="#contact"
          className="hidden rounded-full border border-line bg-white/[0.04] px-4 py-2 text-sm font-medium transition-colors hover:border-accent/40 hover:bg-accent/10 xl:inline-flex"
        >
          Kontakt aufnehmen
        </a>

        <button
          type="button"
          className="-mr-2 grid size-11 place-items-center rounded-full text-fg lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: '100dvh' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden lg:hidden"
          >
            <ul className="flex flex-col gap-1 px-5 pt-4 pb-10">
              {nav.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.04 }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    className="block border-b border-line py-4 text-2xl font-medium tracking-tight"
                  >
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
