interface ProgressBarProps {
  label: string
  progress: number // 0 to 1
}

export default function ProgressBar({ label, progress }: ProgressBarProps) {
  const pct = Math.round(progress * 100)
  return (
    <div style={{ maxWidth: 800, margin: '0.5rem auto', textAlign: 'left' }}>
      <span>{label}</span>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} progress`}
        style={{ background: '#ddd', borderRadius: 6, height: 14 }}
      >
        <div
          style={{ width: `${pct}%`, background: '#4a7cff', height: '100%', borderRadius: 6, transition: 'width 0.15s' }}
        />
      </div>
    </div>
  )
}