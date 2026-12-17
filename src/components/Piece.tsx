const PIECES: Record<string, string> = {
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
}

interface PieceProps {
  piece: string
  color: 'w' | 'b'
}

export function Piece({ piece, color }: PieceProps) {
  const isWhite = color === 'w'
  return (
    <span
      className="block text-center"
      style={{
        color: isWhite ? '#ffffff' : '#111827',
        textShadow: isWhite
          ? '0 0 10px rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.8)'
          : '0 0 10px rgba(255,255,255,0.9), 0 0 20px rgba(255,255,255,0.8)',
      }}
    >
      {PIECES[piece]}
    </span>
  )
}
