/** One timeline card opened up: rate it, pin its category, replay it, and re-file the windows inside it. */
import { useState } from 'react'
import { postCard, postLabel } from './api.ts'
import type { CardRating, DaySummary, TimelineItem } from './types.ts'
import { howLabel } from './rules.ts'
import { Replay } from './Replay.tsx'
import { fmtClock, fmtShort } from './format.ts'

export const RATINGS: { id: CardRating; label: string }[] = [
  { id: 'focused', label: 'Focused' },
  { id: 'neutral', label: 'Neutral' },
  { id: 'distracted', label: 'Distracted' },
]

/** One card opened up: rate it, pin its category, and re-file the windows inside it. */
export function CardDetail({ day, item, onChanged }: { day: DaySummary; item: TimelineItem; onChanged: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const cat = new Map(day.categories.map((c) => [c.id, c]))
  const windows = item.windows ?? []
  const distractions = item.distractions ?? []
  const log = item.log ?? []

  async function write(fn: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await fn()
      onChanged()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="day-tl__detail">
      <div className="day-tl__controls">
        <div className="day-rate" role="group" aria-label="How did this go?">
          {RATINGS.map((r) => {
            const on = item.rating === r.id
            return (
              <button
                key={r.id}
                type="button"
                className={`plinth-btn plinth-btn--xs ${on ? 'plinth-btn--ink' : 'plinth-btn--ghost'}`}
                aria-pressed={on}
                disabled={busy}
                onClick={() => void write(() => postCard(day.date, item.id, { rating: on ? null : r.id }))}
              >
                <span className="plinth-btn__face">
                  <span className="plinth-btn__label">{r.label}</span>
                </span>
              </button>
            )
          })}
        </div>
        <label className="day-tl__cat">
          <span>Category</span>
          <select
            className="studio-select"
            value={item.categoryLocked ? item.categoryId : ''}
            disabled={busy}
            onChange={(e) => void write(() => postCard(day.date, item.id, { categoryId: e.target.value || null }))}
          >
            <option value="">Auto ({cat.get(item.autoCategoryId ?? item.categoryId)?.name ?? 'Other'})</option>
            {day.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {item.categoryLocked && <span className="pl-badge pl-badge--info">set by you</span>}
        </label>
        <Replay date={day.date} start={item.start} end={item.end} title={item.title} />
      </div>

      {distractions.length > 0 && (
        <div className="day-mini">
          <span className="day-mini__h">Distractions</span>
          <ul className="day-mini__list">
            {distractions.map((d, i) => (
              <li key={i}>
                <span className="day-mini__text" title={d.label}>
                  {d.label}
                </span>
                <span className="day-mini__min">{fmtShort(d.minutes)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {log.length > 0 && (
        <div className="day-mini">
          <span className="day-mini__h">Timeline</span>
          <ol className="day-mini__list day-mini__list--log">
            {log.map((l, i) => (
              <li key={i}>
                <span className="day-mini__at">{fmtClock(l.at)}</span>
                <span className="day-mini__text" title={l.text}>
                  {l.text}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {windows.length > 0 ? (
        <ul className="day-win">
          {windows.map((w) => {
            const hint = howLabel(w.how)
            return (
              <li key={`${w.app}|${w.title}`} className="day-win__item">
                <span className="day-win__main">
                  <span className="day-win__app">{w.app}</span>
                  <span className="day-win__title" title={w.title}>
                    {w.title}
                  </span>
                  {w.domain && <span className="day-win__domain">{w.domain}</span>}
                </span>
                <span className="day-win__min">{fmtShort(w.minutes)}</span>
                {w.private ? (
                  <span className="day-win__cat day-muted" title="A private window: its title stays on this computer, so it can’t be re-filed here.">
                    private
                  </span>
                ) : (
                  <span className="day-win__cat">
                    <select
                      className="studio-select"
                      value={w.categoryId}
                      disabled={busy}
                      aria-label={`Category for ${w.app}: ${w.title}`}
                      onChange={(e) => void write(() => postLabel(w.app, w.title, e.target.value))}
                    >
                      {!cat.has(w.categoryId) && <option value={w.categoryId}>{w.categoryId}</option>}
                      {day.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {hint && (
                      <span className="day-win__how" title={w.how === 'local' ? 'Filed like a similar window you labelled' : `Filed by ${hint === 'you' ? 'you' : `the ${hint}`}`}>
                        {hint}
                      </span>
                    )}
                    {w.how === 'you' && (
                      <button type="button" className="day-linkbtn" disabled={busy} onClick={() => void write(() => postLabel(w.app, w.title, null))}>
                        undo
                      </button>
                    )}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="day-muted">No window details for this block.</p>
      )}
      {windows.length > 0 && <p className="day-muted day-win__note">Changing a window’s category files it (and look-alikes that only differ by numbers) there from now on.</p>}
      {error && <p className="day-edit__error">{error}</p>}
    </div>
  )
}
