/**
 * The timeline as a calendar day: an hour axis down the side, one card per block of work placed at its time
 * and sized by its length, coloured by category. Picking a card opens it in the pane beside the calendar.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { CardDetail, RATINGS } from './CardDetail.tsx'
import type { DayCategory, DaySummary, TimelineItem } from './types.ts'
import { NEUTRAL_COLOR, awaitingAiTitle, colorOf, distractionChip, fmtShort, minutesBetween } from './format.ts'
import { fmtHour, fmtTime, hourRange, hourTicks, placeCards } from './layout.ts'

const PX_PER_MIN = 2

export const catColor = (c: Pick<DayCategory, 'kind' | 'color'> | undefined): string => (!c || c.kind === 'neutral' ? NEUTRAL_COLOR : colorOf(c.color))

/** The categories that have time today, as chips: a quick key for the card colours. */
export function Legend({ categories }: { categories: DayCategory[] }) {
  const used = categories.filter((c) => c.minutes > 0).sort((a, b) => b.minutes - a.minutes)
  if (!used.length) return null
  return (
    <ul className="flow-legend" aria-label="Categories today">
      {used.map((c) => (
        <li key={c.id} className="flow-chip">
          <span className="flow-chip__dot" style={{ background: catColor(c) }} />
          {c.name}
          <span className="flow-chip__min">{fmtShort(c.minutes)}</span>
        </li>
      ))}
    </ul>
  )
}

export function Calendar({ day, today, onChanged, idle }: { day: DaySummary; today: string; onChanged: () => void; idle: ReactNode }) {
  const cat = new Map(day.categories.map((c) => [c.id, c]))
  const dev = new Map(day.devices.map((d) => [d.id, d.name]))
  const [open, setOpen] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const isToday = day.date === today
  useEffect(() => {
    if (!isToday) return
    const t = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(t)
  }, [isToday])

  const keyOf = (t: TimelineItem, i: number) => t.id ?? `${t.start}-${i}`
  const { from, to } = hourRange(day.timeline, day.date, isToday ? now : undefined)
  const { cards, bottom } = placeCards(day.timeline, from, PX_PER_MIN)
  const height = Math.max(((to - from) / 60_000) * PX_PER_MIN, bottom) + 8
  const selected = day.timeline.find((t, i) => keyOf(t, i) === open) ?? null
  const selectedCat = selected ? cat.get(selected.categoryId) : undefined
  const nowTop = ((now - from) / 60_000) * PX_PER_MIN

  return (
    <div className="flow-cal">
      <section className="pl-press flow-cal__main">
        <div className="pl-panel">
          <div className="pl-panel__head">
            <span className="pl-panel__title">Timeline</span>
            <span className="day-muted">{day.timeline.length} blocks</span>
          </div>
          <div className="flow-cal__scroll">
            {day.timeline.length === 0 && <p className="pl-empty flow-cal__empty">Nothing tracked yet. Cards appear here as you work.</p>}
            <ol className="flow-grid" style={{ height }}>
              {hourTicks(from, to).map((t) => (
                <li key={t} className="flow-hour" style={{ top: ((t - from) / 60_000) * PX_PER_MIN }} aria-hidden="true">
                  <span>{fmtHour(t)}</span>
                </li>
              ))}
              {isToday && nowTop >= 0 && nowTop <= height && <li className="flow-now" style={{ top: nowTop }} aria-hidden="true" />}
              {cards.map(({ item: t, top, height: h }) => {
                const c = cat.get(t.categoryId)
                const key = keyOf(t, day.timeline.indexOf(t))
                const isOpen = open === key
                const chip = distractionChip(t.distractions)
                return (
                  <li key={key} className="flow-slot" style={{ top, height: h }}>
                    <button
                      type="button"
                      className={`flow-card is-${c?.kind ?? 'neutral'} ${isOpen ? 'is-open' : ''} ${h < 46 ? 'is-short' : ''}`}
                      style={{ ['--c' as string]: catColor(c) }}
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? 'flow-detail' : undefined}
                      onClick={() => setOpen(isOpen ? null : key)}
                    >
                      <span className="flow-card__title">{t.title}</span>
                      <span className="flow-card__time">
                        {fmtTime(t.start)} – {fmtTime(t.end)}
                        {chip && <span className="day-tl__distracted">{chip}</span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </section>

      <aside className="flow-side">
        {selected ? (
          <section className="pl-press" id="flow-detail">
            <div className="pl-panel">
              <div className="pl-panel__head flow-detail__head">
                <span className="flow-detail__cat">
                  <span className="flow-chip__dot" style={{ background: catColor(selectedCat) }} />
                  {selectedCat?.name ?? 'Other'} · {dev.get(selected.device) ?? selected.device}
                </span>
                <button type="button" className="pl-iconbtn" onClick={() => setOpen(null)} aria-label="Close card" title="Close">
                  <X size={16} />
                </button>
              </div>
              <div className="pl-panel__body flow-detail__body">
                <h2 className="flow-detail__title">{selected.title}</h2>
                <p className="flow-detail__time">
                  {fmtTime(selected.start)} – {fmtTime(selected.end)} · {fmtShort(minutesBetween(selected.start, selected.end))}
                  {selected.rating && <span className={`day-tl__rated is-${selected.rating}`}>{RATINGS.find((r) => r.id === selected.rating)?.label}</span>}
                </p>
                {selected.summary ? (
                  <p className="flow-detail__sum">{selected.summary}</p>
                ) : (
                  awaitingAiTitle(selected, day.date, today) && <p className="day-muted">The AI writes a title and summary for this card a little later.</p>
                )}
              </div>
              <CardDetail day={day} item={selected} onChanged={onChanged} />
            </div>
          </section>
        ) : (
          <>
            <p className="day-muted flow-side__hint">Pick a card to see what was inside it.</p>
            {idle}
          </>
        )}
      </aside>
    </div>
  )
}
