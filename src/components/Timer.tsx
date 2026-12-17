interface TimerProps {
  label: string
  time: number
  active: boolean
  timeout: boolean
}

export function Timer({ label, time, active, timeout }: TimerProps) {
  const m = Math.floor(time / 60)
  const s = Math.floor(time % 60)
  const text = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">{label}</span>
      <div
        className={`text-3xl font-mono font-bold tabular-nums min-w-[5rem] ${
          timeout
            ? 'text-red-400'
            : active
            ? 'text-white'
            : 'text-gray-300'
        }`}
      >
        {text}
      </div>
    </div>
  )
}
