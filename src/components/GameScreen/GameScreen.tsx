import { useRef, useCallback, useState } from 'react'
import MenuButton from '../ui/MenuButton'
import { useKeyInput } from '../../game/useKeyInput'
import { useGameLoop } from '../../game/useGameLoop'
import { createPlayer, updatePlayer, drawPlayer, CANVAS_WIDTH, CANVAS_HEIGHT } from '../../game/entities/Player'
import { Wire, spawnWire, updateWires, drawWires } from '../../game/entities/Wire'
import { Ball, createBall, updateBalls, drawBalls } from '../../game/entities/Ball'
import { resolveCollisions, checkPlayerHit } from '../../game/collision'
import styles from './GameScreen.module.css'

const MAX_LIVES = 3
const INVINCIBLE_DURATION = 2.0

interface GameScreenProps {
  onGoMain: () => void
  onGoResult: () => void  // TODO: Phase 8에서 제거 — 화면 전환 테스트용 임시 버튼
  onGameOver: () => void
}

export default function GameScreen({ onGoMain, onGoResult, onGameOver }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keys = useKeyInput()
  const playerRef = useRef(createPlayer())
  const wiresRef = useRef<Wire[]>([])
  const ballsRef = useRef<Ball[]>([createBall()])
  const fireCooldownRef = useRef(0)
  const livesRef = useRef(MAX_LIVES)
  const invincibleRef = useRef(0)
  const [lives, setLives] = useState(MAX_LIVES)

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

    // 피격 판정
    invincibleRef.current = Math.max(0, invincibleRef.current - deltaTime)
    if (invincibleRef.current === 0 && checkPlayerHit(player, ballsRef.current)) {
      livesRef.current -= 1
      setLives(livesRef.current)
      invincibleRef.current = INVINCIBLE_DURATION
      if (livesRef.current <= 0) {
        onGameOver()
      }
    }
  }, [keys, onGameOver])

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

    // 무적 중 플레이어 깜빡임
    const blink = invincibleRef.current > 0 && Math.floor(invincibleRef.current / 0.15) % 2 === 0
    if (!blink) {
      drawPlayer(ctx, playerRef.current)
    }
  }, [])

  useGameLoop(update, draw)

  return (
    <div className={styles.container}>
      <div className={styles.hud}>
        <MenuButton label="메인으로" onClick={onGoMain} />
        <div className={styles.lives}>
          {Array.from({ length: MAX_LIVES }, (_, i) => (
            <span key={i} className={i < lives ? styles.heartFull : styles.heartEmpty}>
              {i < lives ? '♥' : '♡'}
            </span>
          ))}
        </div>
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
