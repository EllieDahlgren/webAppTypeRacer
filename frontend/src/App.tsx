import { useMemo } from 'react'
import PassageDisplay from './components/PassageDisplay'
import TypingInput from './components/TypingInput'
import { useTypingGame } from './hooks/useTypingGame'
import { getWordStatuses } from './utils/typing'
import ProgressBar from './components/ProgressBar'

const SAMPLE =
  'The quick brown fox jumps over the lazy dog while the sun sets slowly behind the hills.'

export default function App() {
  const { typed, setTyped, states, stats, finished, reset } = useTypingGame(SAMPLE)
  const words = useMemo(() => getWordStatuses(SAMPLE, typed), [typed])
  const doneWords = words.filter((w) => w.status === 'done').length
  const wrongWords = words.filter((w) => w.status === 'wrong').length

  return (
    <main style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>Typeracer Arena</h1>
      <ProgressBar label="You" progress={stats.progress} />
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