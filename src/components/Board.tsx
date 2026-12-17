import { useMemo } from 'react'
import { Square } from './Square'

interface BoardProps {
  board: (({ type: string; color: 'w' | 'b' } | null)[])[]
  selected: string | null
  targets: string[]
  lastMove: { from: string; to: string } | null
  checkSquare: string | null
  onSquareClick: (square: string) => void
}

export function Board({
  board,
  selected,
  targets,
  lastMove,
  checkSquare,
  onSquareClick,
}: BoardProps) {
  const squares = useMemo(() => {
    const cells: string[] = []
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const file = String.fromCharCode(97 + f)
        const rank = 8 - r
        cells.push(`${file}${rank}`)
      }
    }
    return cells
  }, [])

  const lastFrom = lastMove?.from
  const lastTo = lastMove?.to

  return (
    <div className="grid grid-cols-8 grid-rows-8 aspect-square w-full border border-gray-700/60 rounded-lg shadow-2xl bg-gray-900">
      {squares.map((square, i) => {
        const r = Math.floor(i / 8)
        const f = i % 8
        const cell = board[r]?.[f]
        const letter = cell ? (cell.color === 'w' ? cell.type : cell.type.toLowerCase()) : null
        return (
          <Square
            key={square}
            square={square}
            piece={letter}
            pieceColor={cell ? cell.color : null}
            selected={selected === square}
            target={targets.includes(square)}
            lastMove={lastFrom === square || lastTo === square}
            check={checkSquare === square}
            onClick={() => onSquareClick(square)}
          />
        )
      })}
    </div>
  )
}
