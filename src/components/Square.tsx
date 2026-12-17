import { Piece } from './Piece'

interface SquareProps {
  square: string
  piece: string | null
  pieceColor: 'w' | 'b' | null
  selected: boolean
  target: boolean
  lastMove: boolean
  check: boolean
  onClick: () => void
}

export function Square({
  square,
  piece,
  pieceColor,
  selected,
  target,
  lastMove,
  check,
  onClick,
}: SquareProps) {
  let classes =
    'flex items-center justify-center cursor-pointer border-b border-r transition-colors'
  if (check) classes += ' bg-red-500/40'
  else if (selected) classes += ' bg-amber-400/70'
  else if (lastMove) classes += ' bg-amber-300/40'
  else if (target) classes += ' bg-green-500/20'
  else classes += (parseInt(square[1]) + (square.charCodeAt(0) - 97)) % 2 === 1
    ? ' bg-board-light'
    : ' bg-board-dark'

  return (
    <div className={classes} onClick={onClick}>
      {piece && pieceColor && (
        <Piece piece={piece} color={pieceColor} />
      )}
      {target && !piece && (
        <div className="w-4 h-4 rounded-full bg-black/50" />
      )}
    </div>
  )
}
