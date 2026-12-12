import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { parseApiError } from '../api/errors'
import AppHeader from '../components/AppHeader'
import PassageDisplay from '../components/PassageDisplay'
import RaceTrack from '../components/RaceTrack'
import TypingInput from '../components/TypingInput'
import { useBots } from '../hooks/useBots'
import { useRace } from '../hooks/useRaces'
import { useTypingGame } from '../hooks/useTypingGame'
import { useAuthStore } from '../store/authStore'
import type { Player } from '../types/typing'
import { getWordStatuses } from '../utils/typing'

export default function RacePage() {
  const { id } = useParams()
  const raceId = id !== undefined && /^\d+$/.test(id) ? Number(id) : undefined
  const race = useRace(raceId)

  if (raceId === undefined) {
    return (
      <main style={{ padding: '2rem' }}>
        <p role="alert">That race id is not valid. <Link to="/">Back to lobby</Link></p>
      </main>
    )
  }
  if (race.isLoading) return <main style={{ padding: '2rem' }}><p>Loading race...</p></main>
  if (race.isError || !race.data) {
    return (
      <main style={{ padding: '2rem' }}>
        <p role="alert" style={{ color: '#d64545' }}>
          {race.isError ? parseApiError(race.error).message : 'Race not found.'}{' '}
          <Link to="/">Back to lobby</Link>
        </p>
      </main>
    )
  }

  return (
    <RaceView
      key={race.data.id}
      raceId={race.data.id}
      passage={race.data.passage.text}
      racers={race.data.results.map((r) => r.username)}
    />
  )
}

interface RaceViewProps {
  raceId: number
  passage: string
  racers: string[]
}

function RaceView({ raceId, passage, racers }: RaceViewProps) {
  const user = useAuthStore((s) => s.user)
  const { typed, setTyped, states, stats, finished, started, reset } = useTypingGame(passage)
  const bots = useBots(passage.length, started && !finished)

  const me: Player = { id: 'me', name: user?.username ?? 'You', progress: stats.progress, wpm: stats.wpm }
  const players = [me, ...bots]

  const words = useMemo(() => getWordStatuses(passage, typed), [passage, typed])
  const doneWords = words.filter((w) => w.status === 'done').length
  const wrongWords = words.filter((w) => w.status === 'wrong').length

  return (
    <main style={{ padding: '2rem', textAlign: 'center' }}>
      <AppHeader />
      <h1>Race #{raceId}</h1>
      <p>Players in this race: {racers.join(', ')}</p>
      <RaceTrack players={players} />
      <PassageDisplay passage={passage} states={states} />
      <TypingInput value={typed} onChange={setTyped} disabled={finished} />
      <p aria-live="polite">
        WPM: {stats.wpm} | Accuracy: {stats.accuracy}% | Progress: {Math.round(stats.progress * 100)}%
      </p>
      <p>
        Words correct: {doneWords}/{words.length} | Words with mistakes: {wrongWords}
      </p>
      {finished && (
        <p>
          Finished! <button onClick={reset}>Try again</button> <Link to="/">Back to lobby</Link>
        </p>
      )}
    </main>
  )
}