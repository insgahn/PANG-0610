import { useRef, useCallback } from 'react'
import MenuButton from '../ui/MenuButton'
import { useKeyInput } from '../../game/useKeyInput'
import { useGameLoop } from '../../game/useGameLoop'
import { createPlayer, updatePlayer, drawPlayer, CANVAS_WIDTH, CANVAS_HEIGHT } from '../../game/entities/Player'
import { Wire, spawnWire, updateWires, drawWires } from '../../game/entities/Wire'
import { Ball, createBall, updateBalls, drawBalls } from '../../game/entities/Ball'
import { resolveCollisions } from '../../game/collision'
import styles from './GameScreen.module.css'

interface GameScreenProps {
  onGoMain: () => void
  onGoResult: () => void  // TODO: Phase 8에서 실제 클리어/게임오버 로직으로 대체 후 제거
}

export default function GameScreen({ onGoMain, onGoResult }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keys = useKeyInput()
  const playerRef = useRef(createPlayer())
  const wiresRef = useRef<Wire[]>([])
  const ballsRef = useRef<Ball[]>([createBall()])
  const fireCooldownRef = useRef(0)

  const update = useCallback((deltaTime: number) => {
    const player = playerRef.current

    updatePlayer(player, keys.current, deltaTime)

    fireCooldownRef.current = Math.max(0, fireCooldownRef.current - deltaTime)
    if (keys.current.has(' ') && fireCooldownRef.current === 0) {
      wiresRef.current = [...wiresRef.current, spawnWire(player)]
      fireCooldownRef.current = 0.1
    }

    wiresRef.current = updateWires(wiresRef.current, deltaTime)
    updateBalls(ballsRef.current, deltaTime)

    const { nextWires, nextBalls } = resolveCollisions(wiresRef.current, ballsRef.current)
    wiresRef.current = nextWires
    ballsRef.current = nextBalls
  }, [keys])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    ctx.fillStyle = '#0d0f1a'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    drawBalls(ctx, ballsRef.current)
    drawWires(ctx, wiresRef.current)
    drawPlayer(ctx, playerRef.current)
  }, [])

  useGameLoop(update, draw)

  return (
    <div className={styles.container}>
      <div className={styles.hud}>
        <MenuButton label="메인으로" onClick={onGoMain} />
        {/* TODO: Phase 8에서 제거 — 화면 전환 테스트용 임시 버튼 */}
        <MenuButton label="결과보기 (임시)" onClick={onGoResult} />
      </div>

      <div className={styles.canvasWrapper}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className={styles.canvas}
        />
      </div>
    </div>
  )
}
