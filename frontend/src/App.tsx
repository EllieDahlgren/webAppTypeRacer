import { useMemo } from 'react'
import PassageDisplay from './components/PassageDisplay'
import RaceTrack from './components/RaceTrack'
import TypingInput from './components/TypingInput'
import { useBots } from './hooks/useBots'
import { useTypingGame } from './hooks/useTypingGame'
import type { Player } from './types/typing'
import { getWordStatuses } from './utils/typing'

const SAMPLE =
  'The quick brown fox jumps over the lazy dog while the sun sets slowly behind the hills.'

export default function App() {
  const { typed, setTyped, states, stats, finished, started, reset } = useTypingGame(SAMPLE)
  const bots = useBots(SAMPLE.length, started && !finished)

  const me: Player = { id: 'me', name: 'You', progress: stats.progress, wpm: stats.wpm }
  const players = [me, ...bots]

  const words = useMemo(() => getWordStatuses(SAMPLE, typed), [typed])
  const doneWords = words.filter((w) => w.status === 'done').length
  const wrongWords = words.filter((w) => w.status === 'wrong').length

  return (
    <main style={{ padding: '2rem', textAlign: 'center' }}>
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