/**
 * Pure helpers for the calendar timeline, the workflow grid, the weekly heat map and the Markdown export.
 * Everything here works on plain times (ms) so it can be tested without a page.
 */
import type { CategoryKind, DayCategory, DaySummary, TimelineItem } from './types.ts'
import { fmtShort, minutesBetween } from './format.ts'

const HOUR = 3_600_000
const MIN = 60_000

type Span = Pick<TimelineItem, 'start' | 'end'>
const ms = (iso: string) => new Date(iso).getTime()

/** ISO time → the reader's own clock style ("9:04 AM" or "09:04"). */
export function fmtTime(iso: string | number, locale?: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleTimeString(locale ?? [], { hour: 'numeric', minute: '2-digit' })
}

/** "9 AM" / "09" style label for an hour line. */
export function fmtHour(at: number, locale?: string): string {
  return new Date(at).toLocaleTimeString(locale ?? [], { hour: 'numeric' })
}

/** Local midnight-based time for "HH" on a YYYY-MM-DD day. */
export function atHour(date: string, hour: number): number {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y!, m! - 1, d!, hour).getTime()
}

/**
 * The hours the calendar shows: from the hour the first card starts in to the hour the last one ends in
 * (and `now`, for today), never fewer than `minHours`. An empty day shows 9 to 17.
 */
export function hourRange(items: Span[], date: string, now?: number, minHours = 6): { from: number; to: number } {
  const starts = items.map((i) => ms(i.start)).filter(Number.isFinite)
  const ends = items.map((i) => ms(i.end)).filter(Number.isFinite)
  if (now !== undefined) ends.push(now)
  if (!starts.length) return { from: atHour(date, 9), to: atHour(date, 17) }
  const from = Math.floor(Math.min(...starts) / HOUR) * HOUR
  let to = Math.ceil(Math.max(...ends, ...starts) / HOUR) * HOUR
  if (to - from < minHours * HOUR) to = from + minHours * HOUR
  return { from, to }
}

/** The hour lines between two times. With `max`, every 2nd, 3rd… hour instead, so no more than `max` labels are drawn. */
export function hourTicks(from: number, to: number, max?: number): number[] {
  const hours = Math.round((to - from) / HOUR)
  const step = max && hours + 1 > max ? Math.ceil((hours + 1) / max) : 1
  const out: number[] = []
  for (let t = from; t <= to; t += step * HOUR) out.push(t)
  return out
}

export interface Placed<T> {
  item: T
  top: number
  height: number
}

/**
 * Where each card sits on the calendar: `top` from its start, `height` from its length. A card is never
 * shorter than `minHeight` (so its title fits), and never overlaps the one before it: it slides down instead.
 */
export function placeCards<T extends Span>(items: T[], from: number, pxPerMin: number, minHeight = 30, gap = 3): { cards: Placed<T>[]; bottom: number } {
  const sorted = [...items].sort((a, b) => a.start.localeCompare(b.start))
  const cards: Placed<T>[] = []
  let bottom = 0
  for (const item of sorted) {
    const natural = ((ms(item.start) - from) / MIN) * pxPerMin
    const top = Math.max(natural, cards.length ? bottom + gap : 0)
    const height = Math.max(minHeight, minutesBetween(item.start, item.end) * pxPerMin - gap)
    cards.push({ item, top, height })
    bottom = top + height
  }
  return { cards, bottom }
}

export interface GridRow {
  id: string
  label: string
  color: string | undefined
  kind: CategoryKind
  /** One number per slot: the share of the slot (0–1) spent in this row. */
  cells: number[]
}

/** How much of [a, b) each slot of `slotMin` minutes from `from` covers, added into `cells`. */
function addSpan(cells: number[], a: number, b: number, from: number, slotMs: number): void {
  for (let i = Math.max(0, Math.floor((a - from) / slotMs)); i < cells.length; i++) {
    const s = from + i * slotMs
    if (s >= b) break
    const part = Math.min(b, s + slotMs) - Math.max(a, s)
    if (part > 0) cells[i] = Math.min(1, cells[i]! + part / slotMs)
  }
}

/**
 * The workflow grid: one row per category that has time (focus and neutral ones, biggest first), then one
 * "Distractions" row for all distraction categories together. Columns are `slotMin`-minute slots.
 */
export function workflowGrid(items: Pick<TimelineItem, 'start' | 'end' | 'categoryId'>[], categories: Pick<DayCategory, 'id' | 'name' | 'kind' | 'color'>[], from: number, to: number, slotMin = 15): GridRow[] {
  const slotMs = slotMin * MIN
  const n = Math.max(0, Math.ceil((to - from) / slotMs))
  const cat = new Map(categories.map((c) => [c.id, c]))
  const rows = new Map<string, GridRow>()
  const distraction: GridRow = { id: '_distraction', label: 'Distractions', color: 'coral', kind: 'distraction', cells: new Array<number>(n).fill(0) }
  for (const it of items) {
    const c = cat.get(it.categoryId)
    let row = distraction
    if (c?.kind !== 'distraction') {
      const id = c?.id ?? 'other'
      row = rows.get(id) ?? { id, label: c?.name ?? 'Other', color: c?.color, kind: c?.kind ?? 'neutral', cells: new Array<number>(n).fill(0) }
      rows.set(id, row)
    }
    addSpan(row.cells, ms(it.start), ms(it.end), from, slotMs)
  }
  const total = (r: GridRow) => r.cells.reduce((s, v) => s + v, 0)
  const out = [...rows.values()].sort((a, b) => total(b) - total(a))
  if (total(distraction) > 0) out.push(distraction)
  return out
}

/**
 * One day of the weekly heat map: per slot, focus share minus distraction share (−1 … 1; 0 = nothing or neutral),
 * between `fromHour` and `toHour` of that day.
 */
export function heatRow(items: Pick<TimelineItem, 'start' | 'end' | 'categoryId'>[], categories: Pick<DayCategory, 'id' | 'kind'>[], date: string, fromHour: number, toHour: number, slotMin = 15): number[] {
  const slotMs = slotMin * MIN
  const from = atHour(date, fromHour)
  const n = Math.max(0, Math.round(((toHour - fromHour) * HOUR) / slotMs))
  const kind = new Map(categories.map((c) => [c.id, c.kind]))
  const focus = new Array<number>(n).fill(0)
  const dist = new Array<number>(n).fill(0)
  for (const it of items) {
    const k = kind.get(it.categoryId)
    if (k === 'focus') addSpan(focus, ms(it.start), ms(it.end), from, slotMs)
    else if (k === 'distraction') addSpan(dist, ms(it.start), ms(it.end), from, slotMs)
  }
  return focus.map((f, i) => Math.round((f - dist[i]!) * 100) / 100)
}

/** The earliest and latest hour any of these days has a card in (defaults 9–18 when all are empty). */
export function weekHours(days: { date: string; timeline: Span[] }[]): { fromHour: number; toHour: number } {
  let lo = 24
  let hi = 0
  for (const d of days) {
    const base = atHour(d.date, 0)
    for (const it of d.timeline) {
      lo = Math.min(lo, Math.floor((ms(it.start) - base) / HOUR))
      hi = Math.max(hi, Math.ceil((ms(it.end) - base) / HOUR))
    }
  }
  if (lo >= hi) return { fromHour: 9, toHour: 18 }
  return { fromHour: Math.max(0, lo), toHour: Math.min(30, hi) }
}

export interface AppGroup {
  id: string
  label: string
  color: string | undefined
  kind: CategoryKind
  minutes: number
  apps: { app: string; minutes: number }[]
}

/** The week's most used apps, grouped by the category each one mostly fell in; biggest category first. */
export function appsByCategory(days: Pick<DaySummary, 'topApps' | 'categories'>[], perGroup = 4): AppGroup[] {
  const groups = new Map<string, AppGroup & { byApp: Map<string, number> }>()
  for (const d of days) {
    const cat = new Map(d.categories.map((c) => [c.id, c]))
    for (const a of d.topApps) {
      const c = cat.get(a.categoryId)
      const id = c?.id ?? 'other'
      const g = groups.get(id) ?? { id, label: c?.name ?? 'Other', color: c?.color, kind: c?.kind ?? 'neutral', minutes: 0, apps: [], byApp: new Map<string, number>() }
      g.minutes += a.minutes
      g.byApp.set(a.app, (g.byApp.get(a.app) ?? 0) + a.minutes)
      groups.set(id, g)
    }
  }
  return [...groups.values()]
    .map(({ byApp, ...g }) => ({ ...g, apps: [...byApp].map(([app, minutes]) => ({ app, minutes })).sort((a, b) => b.minutes - a.minutes).slice(0, perGroup) }))
    .sort((a, b) => b.minutes - a.minutes)
}

function longDate(date: string, locale?: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y!, m! - 1, d!).toLocaleDateString(locale ?? [], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

/** One day as Markdown: totals, the AI summary when there is one, then every card in order. */
export function dayMarkdown(day: DaySummary, locale?: string): string {
  const cat = new Map(day.categories.map((c) => [c.id, c.name]))
  const lines = [`## ${longDate(day.date, locale)}`, '']
  lines.push(`Focus ${fmtShort(day.totals.focusMinutes)} · Distractions ${fmtShort(day.totals.distractionMinutes)} · Active ${fmtShort(day.totals.activeMinutes)}`, '')
  if (day.summary?.text) lines.push(day.summary.text, '')
  const items = [...day.timeline].sort((a, b) => a.start.localeCompare(b.start))
  if (!items.length) lines.push('_Nothing tracked._', '')
  for (const t of items) {
    lines.push(`- **${fmtTime(t.start, locale)} – ${fmtTime(t.end, locale)}** · ${cat.get(t.categoryId) ?? 'Other'} · ${t.title}`)
    if (t.summary) lines.push(`  ${t.summary}`)
  }
  return lines.join('\n').trimEnd() + '\n'
}

/** Several days as one Markdown file, oldest first. */
export function timelineMarkdown(days: DaySummary[], locale?: string): string {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date))
  return `# Timeline\n\n${sorted.map((d) => dayMarkdown(d, locale)).join('\n')}`
}

/** Hand a text file to the browser to save. */
export function saveText(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
