interface GameOverProps {
  status: 'checkmate' | 'stalemate' | 'timeout' | 'draw'
  winner: 'w' | 'b' | null
  timeoutColor: 'w' | 'b' | null
  onRestart: () => void
}

const colorName = (c: 'w' | 'b') => (c === 'w' ? 'Oq' : 'Qora')

export function GameOver({
  status,
  winner,
  timeoutColor,
  onRestart,
}: GameOverProps) {
  let title: string
  if (status === 'timeout') {
    const loser = colorName(timeoutColor!)
    const g = colorName(winner!)
    title = `${loser} vaqti tugadi! ${g} g'olib`
  } else if (status === 'checkmate') {
    title = `Shaxmat! ${colorName(winner!)} g'olib`
  } else if (status === 'stalemate') {
    title = "Durang!"
  } else {
    title = "Durang!"
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/60">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 shadow-2xl max-w-md w-full text-center">
        <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
        <p className="text-gray-400 mb-6">O'yin tugadi.</p>
        <button
          onClick={onRestart}
          className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg transition"
        >
          Qayta o'ynash
        </button>
      </div>
    </div>
  )
}
