import { useMemo } from 'react'
import PassageDisplay from '../components/PassageDisplay'
import RaceTrack from '../components/RaceTrack'
import TypingInput from '../components/TypingInput'
import { useBots } from '../hooks/useBots'
import { useTypingGame } from '../hooks/useTypingGame'
import { useAuthStore } from '../store/authStore'
import type { Player } from '../types/typing'
import { getWordStatuses } from '../utils/typing'

const SAMPLE =
  'The quick brown fox jumps over the lazy dog while the sun sets slowly behind the hills.'

export default function RacePage() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { typed, setTyped, states, stats, finished, started, reset } = useTypingGame(SAMPLE)
  const bots = useBots(SAMPLE.length, started && !finished)

  const me: Player = { id: 'me', name: user?.username ?? 'You', progress: stats.progress, wpm: stats.wpm }
  const players = [me, ...bots]

  const words = useMemo(() => getWordStatuses(SAMPLE, typed), [typed])
  const doneWords = words.filter((w) => w.status === 'done').length
  const wrongWords = words.filter((w) => w.status === 'wrong').length

  return (
    <main style={{ padding: '2rem', textAlign: 'center' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', maxWidth: 800, margin: '0 auto' }}>
        <span>Logged in as <strong>{user?.username}</strong></span>
        <button onClick={logout}>Log out</button>
      </header>
      <h1>Typeracer Arena</h1>
      <RaceTrack players={players} />
      <PassageDisplay passage={SAMPLE} states={states} />
      <TypingInput value={typed} onChange={setTyped} disabled={finished} />
      <p aria-live="polite">
        WPM: {stats.wpm} | Accuracy: {stats.accuracy}% | Progress: {Math.round(stats.progress * 100)}%
      </p>
      <p>
        Words correct: {doneWords}/{words.length} | Words with mistakes: {wrongWords}
      </p>
      {finished && (
        <p>
          Finished! <button onClick={reset}>Try again</button>
        </p>
      )}
    </main>
  )
}