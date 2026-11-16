import type { Player } from '../types/typing'
import ProgressBar from './ProgressBar'

interface RaceBarsProps {
  players: Player[]
}

export default function RaceBars({ players }: RaceBarsProps) {
  return (
    <section aria-label="Race progress">
      {players.map((p) => (
        <ProgressBar key={p.id} label={`${p.name}${p.wpm ? ` (${p.wpm} WPM)` : ''}`} progress={p.progress} />
      ))}
    </section>
  )
}