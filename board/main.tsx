/**
 * kairo's page: one day in four views.
 *
 *   #/day     the timeline      #/daily   workflow grid, standup, targets
 *   #/week    the last 7 days   #/chat    ask about the day
 *
 * Add /<date> (YYYY-MM-DD) for another day; without it, today.
 */
import { StrictMode, startTransition, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../theme/plinth.css'
import './app.css'
import { Day, type DayView } from './day/Day.tsx'

function useHash(): string {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onChange = () => startTransition(() => setHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

const ROUTES: Record<string, DayView> = { day: 'timeline', daily: 'daily', week: 'week', chat: 'chat' }

/** `#/week/2026-10-17` → the Weekly view of that day; no date means today; anything unknown is the timeline. */
export function routeOf(hash: string): { view: DayView; date: string | undefined; known: boolean } {
  const m = /^#\/([a-z]+)(?:\/(\d{4}-\d{2}-\d{2}))?$/.exec(hash)
  const view = m ? ROUTES[m[1]!] : undefined
  return { view: view ?? 'timeline', date: view ? m![2] : undefined, known: !!view }
}

function App() {
  const hash = useHash()
  const { view, date, known } = routeOf(hash)
  useEffect(() => {
    if (!known) window.location.replace('#/day')
  }, [known])
  return (
    <div className="pl-shell tf-shell">
      <main className="pl-content tf-content">
        <Day key={`${view}:${date ?? 'today'}`} date={date} view={view} />
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
