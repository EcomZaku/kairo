/**
 * "Your workflow so far": the day as a grid, one row per category and one column per 15 minutes, so the shape
 * of the day (long focused runs, where the distractions fell) shows at a glance.
 */
import type { DaySummary } from './types.ts'
import { NEUTRAL_COLOR, colorOf } from './format.ts'
import { fmtHour, fmtTime, hourRange, hourTicks, workflowGrid } from './layout.ts'

const SLOT_MIN = 15

export function Workflow({ day, now }: { day: DaySummary; now?: number }) {
  const { from, to } = hourRange(day.timeline, day.date, now, 8)
  const rows = workflowGrid(day.timeline, day.categories, from, to, SLOT_MIN)
  const n = Math.round((to - from) / (SLOT_MIN * 60_000))
  const ticks = hourTicks(from, to, 10)
  return (
    <section className="pl-press flow-work">
      <div className="pl-panel">
        <div className="pl-panel__head">
          <span className="pl-panel__title">Your workflow so far</span>
          <span className="day-muted">one square = {SLOT_MIN} minutes</span>
        </div>
        <div className="pl-panel__body">
          {rows.length === 0 ? (
            <p className="day-muted">Nothing tracked yet.</p>
          ) : (
            <div className="flow-work__scroll">
              <div className="flow-work__grid" style={{ ['--n' as string]: n }} role="table" aria-label="Time per category through the day">
                {rows.map((r) => {
                  const color = r.kind === 'neutral' ? NEUTRAL_COLOR : colorOf(r.color)
                  return (
                    <div key={r.id} className={`flow-work__row ${r.id === '_distraction' ? 'is-distraction' : ''}`} role="row">
                      <span className="flow-work__label" role="rowheader" title={r.label}>
                        {r.label}
                      </span>
                      <span className="flow-work__cells">
                        {r.cells.map((v, i) => (
                          <span
                            key={i}
                            role="cell"
                            className="flow-work__cell"
                            style={v > 0 ? { background: color, opacity: 0.3 + 0.7 * v } : undefined}
                            title={v > 0 ? `${r.label}, ${fmtTime(from + i * SLOT_MIN * 60_000)}: ${Math.round(v * SLOT_MIN)} min` : undefined}
                          />
                        ))}
                      </span>
                    </div>
                  )
                })}
                <div className="flow-work__row flow-work__axis" aria-hidden="true">
                  <span className="flow-work__label" />
                  <span className="flow-work__ticks">
                    {ticks.map((t) => (
                      <span key={t} className={t >= to ? 'is-end' : undefined} style={{ left: `${((t - from) / (to - from)) * 100}%` }}>
                        {fmtHour(t)}
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
