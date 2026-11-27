import { useEffect, useRef } from 'react'

/**
 * Animierter Hintergrund: Mehrere Editor-Fenster, in denen live ein Projekt
 * programmiert wird, und ein Terminal, das baut, testet und committet.
 *
 * - Gezeichnet auf <canvas> (ein Element, keine React-Re-Renders → performant)
 * - Pausiert automatisch, wenn der Bereich nicht sichtbar ist
 * - Bei "Bewegung reduzieren" wird ein ruhiges, fertiges Standbild gezeigt
 * - Inhalte unten in FILES / TERMINAL frei anpassbar
 */

/* ── Inhalte ──────────────────────────────────────────────── */

const FILES: { name: string; code: string }[] = [
  {
    name: 'src/api/projects.ts',
    code: `import { db } from '../db'
import type { Project } from '../types'

// Alle Projekte eines Teams laden
export async function getProjects(teamId: number) {
  const rows = await db.query(
    'SELECT * FROM projects WHERE team_id = $1',
    [teamId],
  )
  return rows.map(toProject)
}

export async function createProject(data: Project) {
  if (!data.title.trim()) {
    throw new Error('Titel fehlt')
  }
  const id = await db.insert('projects', data)
  return { ...data, id }
}

function toProject(row: any): Project {
  return {
    id: row.id,
    title: row.title,
    status: row.status ?? 'offen',
    updatedAt: new Date(row.updated_at),
  }
}`,
  },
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
</script>

<template>
  <section class="dashboard">
    <h1>Projekte ({{ visible.length }})</h1>
    <ProjectCard
      v-for="p in visible"
      :key="p.id"
      :project="p"
    />
  </section>
</template>`,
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
]

/** Terminal: `$ …` wird getippt, alles andere erscheint als Ausgabe. */
const TERMINAL = [
  '$ git checkout -b feature/dashboard',
  "Switched to a new branch 'feature/dashboard'",
  '$ npm run test',
  ' ✓ tests/projects.test.ts (2 tests) 14ms',
  ' Test Files  1 passed (1)',
  '$ npm run build',
  'vite v8.4.0 building for production...',
  '✓ 142 modules transformed.',
  'dist/index.html     0.46 kB',
  'dist/assets/app.js  84.12 kB │ gzip: 31.40 kB',
  '✓ built in 812ms',
  '$ git commit -m "feat: dashboard mit filter"',
  '[feature/dashboard 3f2a1c9] feat: dashboard mit filter',
  ' 3 files changed, 87 insertions(+)',
  '$ git push origin feature/dashboard',
  'To github.com:team/diplomarbeit.git',
  ' * [new branch]  feature/dashboard -> feature/dashboard',
  '$ docker compose up -d',
  ' ✔ Container db   Started',
  ' ✔ Container api  Started',
]

/* ── Syntax-Farben (passend zum Seiten-Design) ─────────────── */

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

const KEYWORDS =
  /^(import|from|export|async|await|function|return|const|let|if|throw|new|type|describe|it|expect|setup|lang|class|v-for|for|in)$/

type Tok = [string, string]

/** Sehr kleiner Syntax-Highlighter – reicht für den Hintergrund. */
function highlight(line: string): Tok[] {
  const out: Tok[] = []
  const trimmed = line.trimStart()
  if (trimmed.startsWith('//')) return [[line, C.dim]]
  const re = /('[^']*'?|"[^"]*"?|`[^`]*`?)|(\d+(?:\.\d+)?)|(<\/?[\w-]+|\/?>)|([A-Za-z_$][\w$-]*)|(\s+)|(.)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(line))) {
    const [t, str, num, tag, word] = m
    if (str) out.push([t, C.string])
    else if (num) out.push([t, C.number])
    else if (tag) out.push([t, C.tag])
    else if (word) {
      const next = line[re.lastIndex]
      if (KEYWORDS.test(word)) out.push([t, C.keyword])
      else if (/^[A-Z]/.test(word)) out.push([t, C.type])
      else if (next === '(') out.push([t, C.fn])
      else out.push([t, C.text])
    } else out.push([t, C.text])
  }
  return out
}

/* ── Fenster-Logik ─────────────────────────────────────────── */

type Pane = {
  kind: 'editor' | 'terminal'
  title: string
  lines: string[]
  file: number // Index in FILES (nur Editor)
  // Fortschritt
  line: number
  col: number
  wait: number // Pause in ms
  done: boolean
  // Layout (Anteile der Canvas-Fläche)
  x: number
  y: number
  w: number
  h: number
}

type Layout = 'background' | 'showcase'

function makePanes(width: number, layout: Layout): Pane[] {
  const mobile = width < 768
  const ed = (i: number, x: number, y: number, w: number, h: number, delay: number): Pane => ({
    kind: 'editor',
    title: FILES[i].name,
    lines: FILES[i].code.split('\n'),
    file: i,
    line: 0,
    col: 0,
    wait: delay,
    done: false,
    x,
    y,
    w,
    h,
  })
  const term = (x: number, y: number, w: number, h: number): Pane => ({
    kind: 'terminal',
    title: 'Terminal — zsh',
    lines: TERMINAL,
    file: -1,
    line: 0,
    col: 0,
    wait: 900,
    done: false,
    x,
    y,
    w,
    h,
  })
  if (layout === 'showcase') {
    // Wie eine IDE: großer Editor links, Tests und Terminal rechts
    if (mobile) return [ed(1, 0.03, 0.03, 0.94, 0.56, 0), term(0.03, 0.62, 0.94, 0.35)]
    return [ed(1, 0.015, 0.03, 0.56, 0.94, 0), ed(2, 0.59, 0.03, 0.395, 0.47, 800), term(0.59, 0.53, 0.395, 0.44)]
  }
  if (mobile) return [ed(1, 0.02, 0.02, 0.96, 0.4, 0), term(0.02, 0.76, 0.96, 0.22)]
  return [
    ed(1, 0.5, 0.07, 0.3, 0.34, 0),
    ed(2, 0.81, 0.16, 0.22, 0.5, 600),
    term(0.52, 0.7, 0.44, 0.28),
  ]
}

/** Zeit vergehen lassen; holt verpasste Schritte nach (gleichmäßiges Tempo auch bei niedriger Bildrate). */
function advance(p: Pane, dt: number): boolean {
  p.wait -= dt
  let changed = false
  for (let n = 0; p.wait <= 0 && n < 8; n++) {
    const carry = p.wait
    step(p)
    p.wait += carry
    changed = true
  }
  return changed
}

/** Einen Schritt weitertippen. */
function step(p: Pane): boolean {
  if (p.done) {
    // Editor öffnet die nächste Datei, Terminal beginnt von vorne
    if (p.kind === 'editor') {
      p.file = (p.file + 1) % FILES.length
      p.title = FILES[p.file].name
      p.lines = FILES[p.file].code.split('\n')
    }
    p.line = 0
    p.col = 0
    p.done = false
    p.wait = 600
    return true
  }
  const current = p.lines[p.line] ?? ''
  const isCommand = p.kind === 'editor' || current.startsWith('$')

  if (isCommand && p.col < current.length) {
    // Führende Leerzeichen sofort, sonst 1–2 Zeichen pro Tick
    if (p.col === 0) p.col = current.length - current.trimStart().length
    p.col = Math.min(current.length, p.col + (Math.random() < 0.3 ? 2 : 1))
    p.wait = p.kind === 'terminal' ? 40 + Math.random() * 35 : 12 + Math.random() * 26
    if (Math.random() < 0.02) p.wait += 400 // kurz "nachdenken"
    return true
  }
  // Zeile fertig → nächste
  p.col = current.length
  p.line++
  p.col = 0
  if (p.line >= p.lines.length) {
    p.line = p.lines.length - 1
    p.col = p.lines[p.line].length
    p.done = true
    p.wait = 3500
    return true
  }
  const next = p.lines[p.line]
  if (p.kind === 'terminal') {
    // Ausgaben erscheinen nach kurzer "Rechenzeit" komplett
    if (!next.startsWith('$')) p.col = next.length
    p.wait = next.startsWith('$') ? 700 : 120 + Math.random() * 260
  } else {
    p.wait = next.trim() === '' ? 120 : 60 + Math.random() * 90
  }
  return true
}

function finish(p: Pane) {
  p.line = p.lines.length - 1
  p.col = p.lines[p.line].length
  p.done = true
  p.wait = Infinity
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

function drawPane(ctx: CanvasRenderingContext2D, p: Pane, W: number, H: number, blink: boolean, fs: number) {
  const x = Math.round(p.x * W)
  const y = Math.round(p.y * H)
  const w = Math.round(p.w * W)
  const h = Math.round(p.h * H)
  const lh = Math.round(fs * 1.7)
  const bar = 30

  // Fenster
  roundRect(ctx, x, y, w, h, 14)
  ctx.fillStyle = 'rgba(14,14,20,0.72)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'
  ctx.lineWidth = 1
  ctx.stroke()

  // Titelleiste
  ctx.save()
  roundRect(ctx, x, y, w, h, 14)
  ctx.clip()
  ctx.fillStyle = 'rgba(255,255,255,0.03)'
  ctx.fillRect(x, y, w, bar)
  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  ctx.fillRect(x, y + bar, w, 1)
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.arc(x + 16 + i * 14, y + bar / 2, 4, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.fill()
  }
  ctx.font = `${fs - 1}px "JetBrains Mono Variable", ui-monospace, monospace`
  ctx.fillStyle = C.dim
  ctx.textBaseline = 'middle'
  ctx.fillText(p.title, x + 64, y + bar / 2)

  // Text
  ctx.font = `${fs}px "JetBrains Mono Variable", ui-monospace, monospace`
  const gutter = p.kind === 'editor' ? 40 : 14
  const top = y + bar + 14
  const maxRows = Math.max(1, Math.floor((h - bar - 20) / lh))
  const visibleUntil = p.line // inkl. aktueller Zeile
  const first = Math.max(0, visibleUntil - maxRows + 1)
  const charW = ctx.measureText('M').width

  for (let i = first; i <= visibleUntil; i++) {
    const raw = p.lines[i] ?? ''
    const text = i === p.line ? raw.slice(0, p.col) : raw
    const ty = top + (i - first) * lh + lh / 2

    if (p.kind === 'editor') {
      ctx.fillStyle = 'rgba(255,255,255,0.18)'
      ctx.textAlign = 'right'
      ctx.fillText(String(i + 1), x + gutter - 12, ty)
      ctx.textAlign = 'left'
      // aktuelle Zeile leicht hervorheben
      if (i === p.line) {
        ctx.fillStyle = 'rgba(109,155,255,0.06)'
        ctx.fillRect(x + 1, ty - lh / 2, w - 2, lh)
      }
    }

    let cx = x + gutter
    const toks: Tok[] =
      p.kind === 'editor'
        ? highlight(text)
        : text.startsWith('$')
          ? [
              ['$ ', C.prompt],
              [text.slice(2), C.text],
            ]
          : [[text, /✓|✔|passed/.test(text) ? C.ok : C.dim]]
    for (const [t, color] of toks) {
      ctx.fillStyle = color
      ctx.fillText(t, cx, ty)
      cx += t.length * charW
      if (cx > x + w - 10) break
    }

    // Cursor
    if (i === p.line && blink && !(p.kind === 'terminal' && p.done)) {
      ctx.fillStyle = 'rgba(109,155,255,0.9)'
      ctx.fillRect(Math.min(cx + 1, x + w - 12), ty - lh * 0.36, Math.max(2, charW * 0.55), lh * 0.72)
    }
  }
  ctx.restore()
}

/* ── Komponente ────────────────────────────────────────────── */

export function CodingBackground({ className = '', layout = 'background' }: { className?: string; layout?: Layout }) {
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
    let raf = 0
    let last = performance.now()
    let visible = true
    let blinkT = 0
    let blink = true
    let dirty = true

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      fs = W < 768 ? 11 : W < 1280 ? 12 : 13
      const fresh = makePanes(W, layout)
      // Fortschritt beim Resize behalten, wenn möglich
      if (panes.length === fresh.length)
        fresh.forEach((p, i) => {
          const o = panes[i]
          Object.assign(p, { title: o.title, lines: o.lines, file: o.file, line: o.line, col: o.col, wait: o.wait, done: o.done })
        })
      panes = fresh
      if (reduce) panes.forEach(finish)
      dirty = true
    }

    const render = () => {
      ctx.clearRect(0, 0, W, H)
      for (const p of panes) drawPane(ctx, p, W, H, blink, fs)
    }

    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      for (const p of panes) if (advance(p, dt)) dirty = true
      blinkT += dt
      if (blinkT > 530) {
        blinkT = 0
        blink = !blink
        dirty = true
      }
      if (dirty) {
        render()
        dirty = false
      }
      if (visible) raf = requestAnimationFrame(tick)
    }

    const start = () => {
      resize()
      render()
      if (!reduce) raf = requestAnimationFrame((t) => ((last = t), tick(t)))
    }

    const ro = new ResizeObserver(() => {
      resize()
      render()
    })
    ro.observe(canvas)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible && !reduce) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(canvas)

    // Erst zeichnen, wenn die Monospace-Schrift geladen ist
    document.fonts?.load('13px "JetBrains Mono Variable"').finally(start) ?? start()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [layout])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}
