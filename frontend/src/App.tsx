import PassageDisplay from './components/PassageDisplay'
import { useTypingGame } from './hooks/useTypingGame'

const SAMPLE =
  'The quick brown fox jumps over the lazy dog while the sun sets slowly behind the hills.'

export default function App() {
  const { typed, setTyped, states, stats, finished, reset } = useTypingGame(SAMPLE)

  return (
    <main style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>Typeracer Arena</h1>
      <PassageDisplay passage={SAMPLE} states={states} />
      <input
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        onPaste={(e) => e.preventDefault()}
        disabled={finished}
        autoFocus
        autoComplete="off"
        spellCheck={false}
        aria-label="Type the passage here"
        style={{ width: '100%', maxWidth: 800, fontSize: '1.2rem', padding: '0.5rem' }}
      />
      <p aria-live="polite">
        WPM: {stats.wpm} | Accuracy: {stats.accuracy}% | Progress: {Math.round(stats.progress * 100)}%
      </p>
      {finished && <p>Finished! <button onClick={reset}>Try again</button></p>}
    </main>
  )
}