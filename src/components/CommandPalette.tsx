import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUp, Copy, CornerDownLeft, Mail, Search, Terminal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { contact, isPlaceholder, nav } from '../content/profile'
import { GithubIcon, LinkedinIcon } from './ui'

/* ── kleine globale Ereignisse, damit andere Komponenten Palette/Toast auslösen können ── */
export const openPalette = () => window.dispatchEvent(new Event('palette:open'))
export const toast = (msg: string) => window.dispatchEvent(new CustomEvent('toast', { detail: msg }))
export const startHackerMode = () => window.dispatchEvent(new Event('hacker:start'))

type Cmd = { id: string; label: string; hint?: string; group: string; icon: ReactNode; run: () => void }

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  const commands = useMemo<Cmd[]>(() => {
    const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    const list: Cmd[] = nav.map((n) => ({ id: 'go-' + n.id, label: n.label, hint: 'Springen', group: 'Navigation', icon: <ArrowRight size={16} />, run: go(n.id) }))
    list.push({ id: 'top', label: 'Nach oben', group: 'Navigation', icon: <ArrowUp size={16} />, run: () => window.scrollTo({ top: 0, behavior: 'smooth' }) })
    if (!isPlaceholder(contact.email)) {
      list.push({
        id: 'copy',
        label: 'E-Mail-Adresse kopieren',
        hint: contact.email,
        group: 'Kontakt',
        icon: <Copy size={16} />,
        run: async () => {
          try {
            await navigator.clipboard.writeText(contact.email)
            toast('E-Mail-Adresse kopiert ✓')
          } catch {
            toast(contact.email)
          }
        },
      })
      list.push({ id: 'mail', label: 'E-Mail schreiben', group: 'Kontakt', icon: <Mail size={16} />, run: () => (window.location.href = `mailto:${contact.email}`) })
    }
    if (!isPlaceholder(contact.github)) list.push({ id: 'gh', label: 'GitHub öffnen', group: 'Kontakt', icon: <GithubIcon className="size-4" />, run: () => window.open(contact.github, '_blank', 'noopener') })
    if (!isPlaceholder(contact.linkedin)) list.push({ id: 'li', label: 'LinkedIn öffnen', group: 'Kontakt', icon: <LinkedinIcon className="size-4" />, run: () => window.open(contact.linkedin, '_blank', 'noopener') })
    list.push({ id: 'hack', label: 'Hacker-Modus starten', hint: 'Easter Egg', group: 'Extras', icon: <Terminal size={16} />, run: startHackerMode })
    return list
  }, [])

  const filtered = commands.filter((c) => (c.label + ' ' + (c.hint ?? '') + ' ' + c.group).toLowerCase().includes(q.trim().toLowerCase()))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('palette:open', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('palette:open', onOpen)
    }
  }, [])

  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement as HTMLElement
      setQ('')
      setSel(0)
      requestAnimationFrame(() => input.current?.focus())
    } else {
      lastFocus.current?.focus?.()
    }
  }, [open])

  const run = (c?: Cmd) => {
    if (!c) return
    setOpen(false)
    setTimeout(c.run, 120)
  }

  let lastGroup = ''
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Befehlspalette"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-raised/95 shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8),0_0_0_1px_rgb(var(--accent-rgb)/0.15)]"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search size={18} className="text-subtle" aria-hidden="true" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setSel(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setSel((s) => Math.min(filtered.length - 1, s + 1))
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setSel((s) => Math.max(0, s - 1))
                  } else if (e.key === 'Enter') {
                    e.preventDefault()
                    run(filtered[sel])
                  } else if (e.key === 'Escape') {
                    setOpen(false)
                  }
                }}
                placeholder="Wohin möchten Sie? Tippen zum Suchen …"
                aria-label="Befehl suchen"
                className="h-14 flex-1 bg-transparent text-base text-fg placeholder:text-subtle focus:outline-none"
              />
              <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[11px] text-subtle">Esc</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Befehle">
              {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-subtle">Nichts gefunden.</li>}
              {filtered.map((c, i) => {
                const header = c.group !== lastGroup
                lastGroup = c.group
                return (
                  <li key={c.id} role="option" aria-selected={i === sel}>
                    {header && <p className="px-3 pt-3 pb-1.5 text-[11px] font-medium tracking-wider text-subtle uppercase">{c.group}</p>}
                    <button
                      type="button"
                      onMouseMove={() => setSel(i)}
                      onClick={() => run(c)}
                      className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] transition-colors ${i === sel ? 'text-fg' : 'text-muted'}`}
                    >
                      {i === sel && <motion.span layoutId="cmd-sel" className="absolute inset-0 -z-10 rounded-xl bg-accent/15 ring-1 ring-accent/30" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                      <span className="text-accent">{c.icon}</span>
                      <span className="flex-1">{c.label}</span>
                      {c.hint && <span className="truncate text-xs text-subtle">{c.hint}</span>}
                      {i === sel && <CornerDownLeft size={14} className="text-subtle" aria-hidden="true" />}
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[11px] text-subtle">
              <span>↑ ↓ zum Auswählen · Enter zum Ausführen</span>
              <span className="font-mono">Strg / ⌘ + K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ── Toasts ────────────────────────────────────────────────────── */
export function Toaster() {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([])
  useEffect(() => {
    const on = (e: Event) => {
      const id = Date.now() + Math.random()
      setItems((l) => [...l, { id, msg: (e as CustomEvent<string>).detail }])
      setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 3200)
    }
    window.addEventListener('toast', on)
    return () => window.removeEventListener('toast', on)
  }, [])
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[160] flex -translate-x-1/2 flex-col items-center gap-2" role="status" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="rounded-full border border-white/10 bg-raised/95 px-5 py-2.5 text-sm text-fg shadow-2xl backdrop-blur"
          >
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ── Easter Egg: Hacker-Modus (Konami-Code oder über die Palette) ── */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

export function HackerMode() {
  const reduce = useReducedMotion()
  const [on, setOn] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let pos = 0
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      pos = k === KONAMI[pos] ? pos + 1 : k === KONAMI[0] ? 1 : 0
      if (pos === KONAMI.length) {
        pos = 0
        setOn(true)
      }
    }
    const start = () => setOn(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('hacker:start', start)
    // Kleiner Gruß an alle, die in die Entwicklertools schauen
    console.log(
      '%c</> Hallo, Entwickler:in! 👋%c\nSchön, dass du reinschaust. Probier Strg/⌘ + K – oder den Konami-Code (↑ ↑ ↓ ↓ ← → ← → B A).',
      'font: 600 16px Inter, sans-serif; color: #d4ff4f',
      'font: 13px Inter, sans-serif; color: #a1a1aa',
    )
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('hacker:start', start)
    }
  }, [])

  useEffect(() => {
    if (!on) return
    toast('🟢 Hacker-Modus aktiviert')
    if (reduce) {
      const t = setTimeout(() => setOn(false), 2000)
      return () => clearTimeout(t)
    }
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => {
      c.width = window.innerWidth * dpr
      c.height = window.innerHeight * dpr
    }
    resize()
    const fs = 16 * dpr
    const cols = Math.ceil(c.width / fs)
    const drops = Array.from({ length: cols }, () => Math.random() * -50)
    const chars = 'アイウエオカキクケコサシスセソタチツテト0123456789<>/{}=+*ARDA'
    let raf = 0
    let last = 0
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (t - last < 45) return
      last = t
      ctx.fillStyle = 'rgba(9,9,11,0.12)'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.font = `${fs}px "JetBrains Mono Variable", monospace`
      drops.forEach((y, i) => {
        const ch = chars[Math.floor(Math.random() * chars.length)]
        ctx.fillStyle = Math.random() > 0.96 ? '#ffffff' : i % 3 ? '#d4ff4f' : '#8b7cff'
        ctx.fillText(ch, i * fs, y * fs)
        drops[i] = y * fs > c.height && Math.random() > 0.97 ? 0 : y + 1
      })
    }
    raf = requestAnimationFrame(draw)
    const stop = setTimeout(() => setOn(false), 6500)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(stop)
      window.removeEventListener('resize', resize)
    }
  }, [on, reduce])

  return (
    <AnimatePresence>
      {on && !reduce && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[140]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.2 } }}
          aria-hidden="true"
        >
          <canvas ref={canvas} className="h-full w-full opacity-90" />
          <div className="absolute inset-0 grid place-items-center">
            <motion.p
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4, type: 'spring' }}
              className="rounded-2xl border border-accent/40 bg-bg/80 px-8 py-5 font-mono text-lg text-accent shadow-[0_0_60px_rgb(var(--accent-rgb)/0.5)] backdrop-blur sm:text-2xl"
            >
              ACCESS GRANTED: Willkommen im System.
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
