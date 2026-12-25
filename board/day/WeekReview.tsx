/**
 * The weekly review: the last 7 days side by side. A focus/distraction heat map by time of day, where each
 * day's hours went by category, and the most used apps in each category. Built from the same day summaries
 * the timeline uses, so it needs nothing extra from the server.
 */
import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { getSummary } from './api.ts'
import type { DaySummary } from './types.ts'
import { DISTRACTION_COLOR, NEUTRAL_COLOR, colorOf, dayLabel, fmtShort, shiftDate, weekdayShort } from './format.ts'
import { appsByCategory, atHour, fmtHour, fmtTime, heatRow, saveText, timelineMarkdown, weekHours } from './layout.ts'

const FOCUS_COLOR = '#2F7FD1'

function weekdayLong(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y!, m! - 1, d!).toLocaleDateString('en-GB', { weekday: 'long' })
}
const SLOT_MIN = 15

function Axis({ date, fromHour, toHour }: { date: string; fromHour: number; toHour: number }) {
  const step = Math.ceil((toHour - fromHour + 1) / 7)
  const hours: number[] = []
  for (let h = fromHour; h <= toHour; h += step) hours.push(h)
  return (
    <div className="flow-week__row flow-week__axis" aria-hidden="true">
      <span className="flow-week__day" />
      <span className="flow-work__ticks">
        {hours.map((h) => (
          <span key={h} className={h >= toHour ? 'is-end' : undefined} style={{ left: `${((h - fromHour) / (toHour - fromHour)) * 100}%` }}>
            {fmtHour(atHour(date, h))}
          </span>
        ))}
      </span>
    </div>
  )
}

export function WeekReview({ end, today }: { end: string; today: string }) {
  const [days, setDays] = useState<DaySummary[] | null>(null)
  useEffect(() => {
    let alive = true
    setDays(null)
    const dates = Array.from({ length: 7 }, (_, i) => shiftDate(end, i - 6))
    void Promise.all(dates.map((d) => getSummary(d))).then((r) => {
      if (alive) setDays(r.map((x) => x.data))
    })
    return () => {
      alive = false
    }
  }, [end])

  if (!days) return <p className="pl-empty">Loading the week…</p>

  const { fromHour, toHour } = weekHours(days)
  const span = (toHour - fromHour) * 3_600_000
  const focus = days.reduce((s, d) => s + d.totals.focusMinutes, 0)
  const distraction = days.reduce((s, d) => s + d.totals.distractionMinutes, 0)
  const active = days.reduce((s, d) => s + d.totals.activeMinutes, 0)
  const best = [...days].sort((a, b) => b.totals.focusMinutes - a.totals.focusMinutes)[0]
  const groups = appsByCategory(days)
  const groupMax = Math.max(1, ...groups.map((g) => g.minutes))

  return (
    <div className="flow-week">
      <section className="pl-press flow-week__wide">
        <div className="pl-panel">
          <div className="pl-panel__head">
            <span className="pl-panel__title">This week</span>
            <button type="button" className="plinth-btn plinth-btn--sm plinth-btn--ghost" onClick={() => saveText(`timeline-${days[0]!.date}-to-${end}.md`, timelineMarkdown(days))}>
              <span className="plinth-btn__face">
                <Download size={14} />
                <span className="plinth-btn__label">Export week</span>
              </span>
            </button>
          </div>
          <div className="pl-panel__body flow-stats">
            <div className="flow-stat">
              <span className="flow-stat__n">{fmtShort(focus)}</span>
              <span className="day-muted">focused</span>
            </div>
            <div className="flow-stat">
              <span className="flow-stat__n">{fmtShort(distraction)}</span>
              <span className="day-muted">on distractions</span>
            </div>
            <div className="flow-stat">
              <span className="flow-stat__n">{fmtShort(active)}</span>
              <span className="day-muted">at the computer</span>
            </div>
            <div className="flow-stat">
              <span className="flow-stat__n">{best && best.totals.focusMinutes > 0 ? weekdayLong(best.date) : '—'}</span>
              <span className="day-muted">most focused day</span>
            </div>
          </div>
        </div>
      </section>

      <section className="pl-press">
        <div className="pl-panel">
          <div className="pl-panel__head">
            <span className="pl-panel__title">Focus and distraction heat map</span>
            <span className="day-week__key">
              <span className="day-swatch" style={{ background: FOCUS_COLOR }} /> focused
              <span className="day-swatch" style={{ background: DISTRACTION_COLOR }} /> distracted
            </span>
          </div>
          <div className="pl-panel__body flow-week__chart">
            {days.map((d) => (
              <div key={d.date} className="flow-week__row">
                <a className="flow-week__day" href={`#/day/${d.date}`} title={dayLabel(d.date, today)}>
                  {weekdayShort(d.date)}
                </a>
                <span className="flow-week__cells">
                  {heatRow(d.timeline, d.categories, d.date, fromHour, toHour, SLOT_MIN).map((v, i) => (
                    <span
                      key={i}
                      className="flow-work__cell"
                      style={v !== 0 ? { background: v > 0 ? FOCUS_COLOR : DISTRACTION_COLOR, opacity: 0.25 + 0.75 * Math.min(1, Math.abs(v)) } : undefined}
                      title={v !== 0 ? `${weekdayShort(d.date)} ${fmtTime(atHour(d.date, fromHour) + i * SLOT_MIN * 60_000)}: ${v > 0 ? 'focused' : 'distracted'}` : undefined}
                    />
                  ))}
                </span>
              </div>
            ))}
            <Axis date={end} fromHour={fromHour} toHour={toHour} />
          </div>
        </div>
      </section>

      <section className="pl-press">
        <div className="pl-panel">
          <div className="pl-panel__head">
            <span className="pl-panel__title">Time distribution</span>
            <span className="day-muted">each day, by category</span>
          </div>
          <div className="pl-panel__body flow-week__chart">
            {days.map((d) => {
              const cat = new Map(d.categories.map((c) => [c.id, c]))
              const base = atHour(d.date, fromHour)
              return (
                <div key={d.date} className="flow-week__row">
                  <a className="flow-week__day" href={`#/day/${d.date}`} title={dayLabel(d.date, today)}>
                    {weekdayShort(d.date)}
                  </a>
                  <span className="flow-week__track">
                    {d.timeline.map((t, i) => {
                      const c = cat.get(t.categoryId)
                      const a = new Date(t.start).getTime()
                      const b = new Date(t.end).getTime()
                      return (
                        <span
                          key={t.id ?? i}
                          className="flow-week__bar"
                          style={{ left: `${((a - base) / span) * 100}%`, width: `${((b - a) / span) * 100}%`, background: !c || c.kind === 'neutral' ? NEUTRAL_COLOR : colorOf(c.color) }}
                          title={`${fmtTime(t.start)} – ${fmtTime(t.end)} · ${c?.name ?? 'Other'} · ${t.title}`}
                        />
                      )
                    })}
                  </span>
                </div>
              )
            })}
            <Axis date={end} fromHour={fromHour} toHour={toHour} />
          </div>
        </div>
      </section>

      <section className="pl-press flow-week__wide">
        <div className="pl-panel">
          <div className="pl-panel__head">
            <span className="pl-panel__title">Most used per category</span>
          </div>
          <div className="pl-panel__body">
            {groups.length === 0 ? (
              <p className="day-muted">No apps tracked this week yet.</p>
            ) : (
              <div className="flow-groups">
                {groups.map((g) => {
                  const color = g.kind === 'neutral' ? NEUTRAL_COLOR : colorOf(g.color)
                  return (
                    <div key={g.id} className="flow-group" style={{ ['--c' as string]: color, flexGrow: Math.max(1, Math.round((g.minutes / groupMax) * 6)) }}>
                      <div className="flow-group__head">
                        <span>{g.label}</span>
                        <span>{fmtShort(g.minutes)}</span>
                      </div>
                      <ul className="flow-group__apps">
                        {g.apps.map((a) => (
                          <li key={a.app}>
                            <span className="flow-group__app">{a.app}</span>
                            <span className="flow-group__min">{fmtShort(a.minutes)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
