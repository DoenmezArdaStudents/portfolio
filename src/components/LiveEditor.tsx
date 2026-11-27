import { useEffect, useRef } from 'react'

/**
 * „Typischer Alltag“: Ein ruhig animierter Editor, in dem Schritt für Schritt
 * gearbeitet wird – erst die Komponente, dann der Test, dann Terminal
 * (Tests, Build, Commit). Immer nur ein Fenster ist aktiv, getippt wird in
 * menschlichem Tempo.
 *
 * - Gezeichnet auf <canvas>, pausiert außerhalb des sichtbaren Bereichs
 * - Bei „Bewegung reduzieren“ wird der fertige Endzustand gezeigt
 * - Inhalte in FILES, TERMINAL und SCENES frei anpassbar
 */

/* ── Inhalte ──────────────────────────────────────────────── */

const FILES = [
  {
    name: 'src/components/Dashboard.vue',
    code: `<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getProjects } from '../api/projects'

const projects = ref<Project[]>([])
const filter = ref('alle')

const visible = computed(() =>
  filter.value === 'alle'
    ? projects.value
    : projects.value.filter(p => p.status === filter.value),
)

onMounted(async () => {
  projects.value = await getProjects(1)
})
</script>`,
  },
  {
    name: 'tests/projects.test.ts',
    code: `import { describe, it, expect } from 'vitest'
import { createProject } from '../src/api/projects'

describe('createProject', () => {
  it('legt ein Projekt an', async () => {
    const p = await createProject({ title: 'Diplomarbeit' })
    expect(p.id).toBeDefined()
  })

  it('wirft ohne Titel einen Fehler', async () => {
    await expect(createProject({ title: '' }))
      .rejects.toThrow('Titel fehlt')
  })
})`,
  },
  {
    name: 'src/api/projects.ts',
    code: `import { db } from '../db'
import type { Project } from '../types'

export async function createProject(data: Project) {
  if (!data.title.trim()) {
    throw new Error('Titel fehlt')
  }
  const id = await db.insert('projects', data)
  return { ...data, id }
}`,
  },
]

/** Terminal-Blöcke: `$ …` wird getippt, alles andere ist Ausgabe. */
const TERMINAL = [
  ['$ npm run test', ' ✓ tests/projects.test.ts (2 tests) 14ms', ' Test Files  1 passed (1)'],
  [
    '$ npm run build',
    'vite v8.4.0 building for production...',
    '✓ 142 modules transformed.',
    'dist/assets/app.js  84.12 kB │ gzip: 31.40 kB',
    '✓ built in 812ms',
  ],
  [
    '$ git add .',
    '$ git commit -m "feat: dashboard mit filter"',
    '[feature/dashboard 3f2a1c9] feat: dashboard mit filter',
    ' 3 files changed, 87 insertions(+)',
    '$ git push',
    '   9d1e4b2..3f2a1c9  feature/dashboard -> feature/dashboard',
  ],
]

type Role = 'main' | 'side' | 'term'

/** Ablauf: welches Fenster als Nächstes was tut. */
const SCENES: { pane: Role; file?: number; term?: number }[] = [
  { pane: 'main', file: 0 }, // Komponente schreiben
  { pane: 'side', file: 1 }, // Test schreiben
  { pane: 'term', term: 0 }, // Tests ausführen
  { pane: 'main', file: 2 }, // API-Funktion
  { pane: 'term', term: 1 }, // Build
  { pane: 'term', term: 2 }, // Commit & Push
]

/* ── Tempo (ms) ────────────────────────────────────────────── */

const T = {
  key: () => 75 + Math.random() * 70, // pro Zeichen (~10 Zeichen/s)
  termKey: () => 90 + Math.random() * 60,
  lineEnd: () => 320 + Math.random() * 260,
  blankLine: () => 450,
  enter: () => 650, // nach einem Terminal-Befehl
  output: () => 260 + Math.random() * 380,
  sceneGap: () => 1400,
  loopHold: 6000, // Endzustand stehen lassen
}

/* ── Syntax-Farben ─────────────────────────────────────────── */

const C = {
  text: '#c9cbd6',
  dim: '#5d6070',
  keyword: '#a99cff',
  string: '#9fdcae',
  number: '#f5b38a',
  fn: '#e6c07b',
  type: '#7fb0ff',
  tag: '#ff8fa3',
  ok: '#4ade80',
  prompt: '#6d9bff',
}
const KEYWORDS = /^(import|from|export|async|await|function|return|const|let|if|throw|new|type|setup|lang)$/

type Tok = [string, string]

function highlight(line: string): Tok[] {
  if (line.trimStart().startsWith('//')) return [[line, C.dim]]
  const out: Tok[] = []
  const re = /('[^']*'?|"[^"]*"?|`[^`]*`?)|(\d+(?:\.\d+)?)|(<\/?[\w-]+|\/?>)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(line))) {
    const [t, str, num, tag, word] = m
    if (str) out.push([t, C.string])
    else if (num) out.push([t, C.number])
    else if (tag) out.push([t, C.tag])
    else if (word) {
      if (KEYWORDS.test(word)) out.push([t, C.keyword])
      else if (/^[A-Z]/.test(word)) out.push([t, C.type])
      else if (line[re.lastIndex] === '(') out.push([t, C.fn])
      else out.push([t, C.text])
    } else out.push([t, C.text])
  }
  return out
}

/* ── Zustand ───────────────────────────────────────────────── */

type Pane = {
  role: Role
  kind: 'editor' | 'terminal'
  title: string
  lines: string[]
  line: number // aktuelle Zeile; === lines.length → fertig
  col: number
  x: number
  y: number
  w: number
  h: number
}

function layout(width: number): Pane[] {
  const mk = (role: Role, title: string, x: number, y: number, w: number, h: number): Pane => ({
    role,
    kind: role === 'term' ? 'terminal' : 'editor',
    title,
    lines: [],
    line: 0,
    col: 0,
    x,
    y,
    w,
    h,
  })
  if (width < 768) {
    // Handy: ein Editor (übernimmt auch die Testdatei) + Terminal
    return [mk('main', FILES[0].name, 0.03, 0.03, 0.94, 0.55), mk('term', 'Terminal — zsh', 0.03, 0.61, 0.94, 0.36)]
  }
  return [
    mk('main', FILES[0].name, 0.015, 0.03, 0.56, 0.94),
    mk('side', FILES[1].name, 0.59, 0.03, 0.395, 0.47),
    mk('term', 'Terminal — zsh', 0.59, 0.53, 0.395, 0.44),
  ]
}

/* ── Zeichnen ──────────────────────────────────────────────── */

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawPane(ctx: CanvasRenderingContext2D, p: Pane, W: number, H: number, fs: number, active: boolean, cursorOn: boolean) {
  const x = Math.round(p.x * W)
  const y = Math.round(p.y * H)
  const w = Math.round(p.w * W)
  const h = Math.round(p.h * H)
  const lh = Math.round(fs * 1.75)
  const bar = 32
  const mono = '"JetBrains Mono Variable", ui-monospace, monospace'

  // Fenster
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 14)
  ctx.fillStyle = '#0e0e14'
  ctx.fill()
  ctx.strokeStyle = active ? 'rgba(109,155,255,0.35)' : 'rgba(255,255,255,0.07)'
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.save()
  roundRect(ctx, x, y, w, h, 14)
  ctx.clip()

  // Titelleiste
  ctx.fillStyle = 'rgba(255,255,255,0.03)'
  ctx.fillRect(x, y, w, bar)
  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  ctx.fillRect(x, y + bar, w, 1)
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.arc(x + 17 + i * 14, y + bar / 2, 4, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.fill()
  }
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = `${fs - 1}px ${mono}`
  ctx.fillStyle = active ? '#9aa0b4' : C.dim
  ctx.fillText(p.title, x + 66, y + bar / 2)

  // Inhalt
  ctx.font = `${fs}px ${mono}`
  const gutter = p.kind === 'editor' ? 44 : 16
  const top = y + bar + 12
  const rows = Math.max(1, Math.floor((h - bar - 18) / lh))

  // Terminal zeigt am Ende eine leere Eingabezeile
  const display = p.kind === 'terminal' && p.line >= p.lines.length ? [...p.lines, '$ '] : p.lines
  const cur = Math.min(p.line, display.length - 1)
  const first = Math.max(0, cur - rows + 1)

  for (let i = first; i <= cur && i < display.length; i++) {
    const full = display[i]
    const isCur = i === p.line && p.line < p.lines.length
    const text = isCur ? full.slice(0, p.col) : full
    const ty = top + (i - first) * lh + lh / 2

    if (p.kind === 'editor') {
      if (active && i === cur) {
        ctx.fillStyle = 'rgba(109,155,255,0.07)'
        ctx.fillRect(x + 1, ty - lh / 2, w - 2, lh)
      }
      ctx.textAlign = 'right'
      ctx.fillStyle = active && i === cur ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.18)'
      ctx.fillText(String(i + 1), x + gutter - 14, ty)
      ctx.textAlign = 'left'
    }

    const toks: Tok[] =
      p.kind === 'editor'
        ? highlight(text)
        : text.startsWith('$')
          ? [
              ['$ ', C.prompt],
              [text.slice(2), C.text],
            ]
          : [[text, /✓|passed|->/.test(text) ? C.ok : C.dim]]

    let cx = x + gutter
    for (const [t, color] of toks) {
      ctx.fillStyle = color
      ctx.fillText(t, cx, ty)
      cx += ctx.measureText(t).width
    }

    // Cursor nur im aktiven Fenster, in der aktuellen Zeile
    if (active && cursorOn && i === cur) {
      ctx.fillStyle = '#6d9bff'
      ctx.fillRect(Math.min(cx + 1, x + w - 14), ty - lh * 0.34, 2, lh * 0.68)
    }
  }
  ctx.restore()
}

/* ── Komponente ────────────────────────────────────────────── */

export function LiveEditor({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0
    let H = 0
    let fs = 13
    let panes: Pane[] = []
    let scene = -1
    let wait = 900
    let raf = 0
    let last = 0
    let visible = false
    let sinceKey = 0 // für ruhigen Cursor: blinkt nur, wenn nicht getippt wird

    const paneFor = (role: Role) => panes.find((p) => p.role === role) ?? panes[0]
    const activePane = () => (scene >= 0 && scene < SCENES.length ? paneFor(SCENES[scene].pane) : null)

    const reset = () => {
      for (const p of panes) {
        p.lines = []
        p.line = 0
        p.col = 0
        if (p.role === 'main') p.title = FILES[0].name
        if (p.role === 'side') p.title = FILES[1].name
      }
      scene = -1
    }

    const startScene = (i: number) => {
      scene = i
      const s = SCENES[i]
      const p = paneFor(s.pane)
      if (s.file !== undefined) {
        p.title = FILES[s.file].name
        p.lines = FILES[s.file].code.split('\n')
        p.line = 0
        p.col = 0
      } else if (s.term !== undefined) {
        p.line = p.lines.length
        p.lines = [...p.lines, ...TERMINAL[s.term]]
        p.col = 0
      }
    }

    /** Ein Schritt im aktiven Fenster. Gibt die Wartezeit bis zum nächsten zurück. */
    const step = (): number => {
      if (scene === -1) {
        startScene(0)
        return T.key()
      }
      if (scene >= SCENES.length) {
        reset()
        return 900
      }
      const p = activePane()!
      if (p.line >= p.lines.length) {
        // Szene fertig → nächste oder Endzustand halten
        if (scene + 1 < SCENES.length) {
          startScene(scene + 1)
          return T.sceneGap()
        }
        scene = SCENES.length
        return T.loopHold
      }
      const line = p.lines[p.line]
      const typed = p.kind === 'editor' || line.startsWith('$')

      if (typed && p.col < line.length) {
        // Einrückung sofort übernehmen, danach Zeichen für Zeichen
        if (p.col === 0) p.col = line.length - line.trimStart().length
        if (p.kind === 'terminal' && p.col === 0) p.col = 2 // "$ " sofort
        p.col++
        sinceKey = 0
        return p.kind === 'terminal' ? T.termKey() : T.key()
      }
      // Zeile abgeschlossen
      p.col = 0
      p.line++
      if (p.line >= p.lines.length) return T.lineEnd()
      const next = p.lines[p.line]
      if (p.kind === 'terminal') {
        if (!next.startsWith('$')) {
          p.col = next.length // Ausgabe erscheint als Ganzes
          return line.startsWith('$') ? T.enter() : T.output()
        }
        return line.startsWith('$') ? T.enter() : T.output()
      }
      return next.trim() === '' ? T.blankLine() : T.lineEnd()
    }

    const fastForward = () => {
      reset()
      startScene(0)
      for (let guard = 0; guard < 20000 && scene < SCENES.length; guard++) step()
      scene = SCENES.length - 1
    }

    const render = () => {
      ctx.clearRect(0, 0, W, H)
      const act = activePane()
      const cursorOn = !reduce && (sinceKey < 500 || Math.floor(sinceKey / 530) % 2 === 0)
      for (const p of panes) drawPane(ctx, p, W, H, fs, p === act, cursorOn)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      fs = W < 768 ? 11.5 : 13
      const mobile = W < 768
      if (!panes.length || (panes.length === 2) !== mobile) {
        panes = layout(W)
        if (reduce) fastForward()
        else reset()
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(100, now - last) // nach Pausen kein „Nachholen“
      last = now
      sinceKey += dt
      wait -= dt
      if (wait <= 0) wait = step()
      render()
      if (visible) raf = requestAnimationFrame(tick)
    }

    const ro = new ResizeObserver(() => {
      resize()
      render()
    })
    ro.observe(canvas)

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        cancelAnimationFrame(raf)
        if (visible && !reduce) {
          last = performance.now()
          raf = requestAnimationFrame(tick)
        }
      },
      { threshold: 0.15 },
    )

    const start = () => {
      resize()
      render()
      io.observe(canvas)
    }
    document.fonts?.load('13px "JetBrains Mono Variable"').finally(start) ?? start()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}
