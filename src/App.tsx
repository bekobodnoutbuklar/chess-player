import { useState, useEffect, useRef, useCallback } from 'react'
import { Chess, type Square } from 'chess.js'
import { Board } from './components/Board'
import { Timer } from './components/Timer'
import { GameOver } from './components/GameOver'
import { RotateCw, RefreshCw, Crown, ShieldAlert, Timer as TimerIcon } from 'lucide-react'

type Color = 'w' | 'b'
const COLOR_NAME: Record<Color, string> = { w: 'Oq', b: 'Qora' }
const INITIAL_SECONDS = 600

export default function App() {
  const [game] = useState(() => new Chess())
  const [selected, setSelected] = useState<Square | null>(null)
  const [targets, setTargets] = useState<Square[]>([])
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null)
  const [checkSquare, setCheckSquare] = useState<Square | null>(null)
  const [time, setTime] = useState({ w: INITIAL_SECONDS, b: INITIAL_SECONDS })
  const [turnStart, setTurnStart] = useState(Date.now())
  const [tick, setTick] = useState(0)
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null)
  const [status, setStatus] = useState<
    'playing' | 'checkmate' | 'stalemate' | 'timeout' | 'draw'
  >('playing')
  const [winner, setWinner] = useState<Color | null>(null)
  const [timeoutColor, setTimeoutColor] = useState<Color | null>(null)

  const timeRef = useRef(time)
  const turnStartRef = useRef(turnStart)
  useEffect(() => {
    timeRef.current = time
    turnStartRef.current = turnStart
  }, [time, turnStart])

  useEffect(() => {
    if (status !== 'playing') return
    const id = setInterval(() => {
      setTick((t) => t + 1)
      const now = Date.now()
      const active = game.turn() as Color
      const remaining =
        Math.max(0, timeRef.current[active] - (now - turnStartRef.current) / 1000) || 0
      if (remaining <= 0) {
        setStatus('timeout')
        setTimeoutColor(active)
        setWinner(active === 'w' ? 'b' : 'w')
      }
    }, 300)
    return () => clearInterval(id)
  }, [status])

  const activeColor = game.turn() as Color
  const elapsed = (Date.now() - turnStartRef.current) / 1000
  const activeRemaining = Math.max(0, time[activeColor] - elapsed)
  void tick

  const findKingSquare = useCallback((side: Color): Square | null => {
    const board = game.board()
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = board[r][f]
        if (p && (p.type as string) === 'K' && p.color === side) {
          return `${String.fromCharCode(97 + f)}${8 - r}` as Square
        }
      }
    }
    return null
  }, [])

  const updateCheck = useCallback(() => {
    if (game.inCheck()) setCheckSquare(findKingSquare(game.turn() as Color))
    else setCheckSquare(null)
  }, [findKingSquare])

  const resetGame = useCallback(() => {
    game.reset()
    setSelected(null)
    setTargets([])
    setLastMove(null)
    setCheckSquare(null)
    setTime({ w: INITIAL_SECONDS, b: INITIAL_SECONDS })
    setTurnStart(Date.now())
    setTick(0)
    setPromotion(null)
    setStatus('playing')
    setWinner(null)
    setTimeoutColor(null)
  }, [game])

  const applyMove = useCallback(
    (move: { from: Square; to: Square; color: Color }) => {
      const mover = move.color
      setTime((t) => {
        const e = (Date.now() - turnStartRef.current) / 1000
        return { ...t, [mover]: Math.max(0, t[mover] - e) }
      })
      setLastMove({ from: move.from, to: move.to })
      setSelected(null)
      setTargets([])
      setTurnStart(Date.now())
      updateCheck()
      if (game.isCheckmate()) {
        setStatus('checkmate')
        setWinner(activeColor)
      } else if (game.isStalemate() || game.isDraw() || game.isInsufficientMaterial()) {
        setStatus('stalemate')
      }
    },
    [activeColor, updateCheck]
  )

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (promotion || status !== 'playing') return
      const piece = game.get(square)
      const turn = game.turn() as Color

      if (selected) {
        const legal = game.moves({ square: selected!, verbose: true })
        const target = legal.find((m) => m.to === square)
        if (target) {
          if (target.promotion) {
            setPromotion({ from: selected!, to: square })
            return
          }
          const m = game.move(target)
          if (m) applyMove(m as { from: Square; to: Square; color: Color })
          return
        }
        if (piece && piece.color === turn) {
          setSelected(square)
          setTargets(game.moves({ square, verbose: true }).map((m) => m.to))
          return
        }
        setSelected(null)
        setTargets([])
        return
      }

      if (piece && piece.color === turn) {
        setSelected(square)
        setTargets(game.moves({ square, verbose: true }).map((m) => m.to))
      }
    },
    [promotion, status, selected, applyMove]
  )

  const promote = useCallback(
    (piece: 'q' | 'r' | 'b' | 'n') => {
      if (!promotion) return
      const { from, to } = promotion
      const m = game.move({ from, to, promotion: piece })
      setPromotion(null)
      if (m) applyMove(m as { from: Square; to: Square; color: Color })
    },
    [promotion, applyMove]
  )

  const whiteTime = activeColor === 'w' ? activeRemaining : time.w
  const blackTime = activeColor === 'b' ? activeRemaining : time.b

  let statusText: string
  let statusIcon: React.ReactNode
  if (status === 'timeout') {
    statusText = `${COLOR_NAME[timeoutColor!]} vaqti tugadi! ${COLOR_NAME[winner!]} g'olib`
    statusIcon = <ShieldAlert className="w-6 h-6 text-red-400" />
  } else if (status === 'checkmate') {
    statusText = `Shaxmat! ${COLOR_NAME[winner!]} g'olib`
    statusIcon = <Crown className="w-6 h-6 text-amber-400" />
  } else if (status === 'stalemate' || status === 'draw') {
    statusText = 'Durang!'
    statusIcon = <ShieldAlert className="w-6 h-6 text-gray-400" />
  } else {
    statusText = `${COLOR_NAME[activeColor]} navbati${
      game.inCheck() ? ' — Shax!' : ''
    }`
    statusIcon = <TimerIcon className="w-5 h-5 text-gray-400" />
  }

  return (
    <div className="flex flex-col items-center gap-6 p-4 min-h-[100svh]">
      <h1 className="text-xl font-bold text-white tracking-wide">Shaxmat</h1>

      <div className="flex w-full max-w-[760px] justify-between items-start gap-4">
        <Timer
          label="Oq"
          time={whiteTime}
          active={activeColor === 'w'}
          timeout={timeoutColor === 'w'}
        />
        <Timer
          label="Qora"
          time={blackTime}
          active={activeColor === 'b'}
          timeout={timeoutColor === 'b'}
        />
      </div>

      <div className="relative w-full max-w-[700px] aspect-square">
        <Board
          board={game.board()}
          selected={selected ?? null}
          targets={targets}
          lastMove={lastMove}
          checkSquare={checkSquare}
          onSquareClick={(s) => handleSquareClick(s as Square)}
        />
      </div>

      <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
        {statusIcon}
        <span>{statusText}</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        <button
          onClick={resetGame}
          className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg transition flex items-center justify-center gap-2"
        >
          <RotateCw className="w-4 h-4" /> Yangi o'yin
        </button>
        <button
          onClick={resetGame}
          className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg transition flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" /> Qayta boshlash
        </button>
      </div>

      {promotion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/60">
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 shadow-2xl w-full max-w-sm text-center">
            <h3 className="text-white font-bold mb-4">Donani tanlang</h3>
            <div className="flex justify-center gap-3">
              {(['q', 'r', 'b', 'n'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => promote(p)}
                  className="w-10 h-10 rounded flex items-center justify-center text-2xl border border-gray-600 bg-gray-800 hover:bg-gray-700 transition"
                >
                  {p === 'q' ? '♕' : p === 'r' ? '♖' : p === 'b' ? '♗' : '♘'}
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-gray-500">
              Farzin / Rux / Fil / Ot
            </p>
          </div>
        </div>
      )}

      {status !== 'playing' && (
        <GameOver
          status={status}
          winner={winner!}
          timeoutColor={timeoutColor!}
          onRestart={resetGame}
        />
      )}
    </div>
  )
}
