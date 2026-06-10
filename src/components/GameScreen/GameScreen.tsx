import { useRef, useCallback } from 'react'
import MenuButton from '../ui/MenuButton'
import { useKeyInput } from '../../game/useKeyInput'
import { useGameLoop } from '../../game/useGameLoop'
import { createPlayer, updatePlayer, drawPlayer, CANVAS_WIDTH, CANVAS_HEIGHT } from '../../game/entities/Player'
import styles from './GameScreen.module.css'

interface GameScreenProps {
  onGoMain: () => void
  onGoResult: () => void  // TODO: Phase 8에서 실제 클리어/게임오버 로직으로 대체 후 제거
}

export default function GameScreen({ onGoMain, onGoResult }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keys = useKeyInput()
  const playerRef = useRef(createPlayer())

  const update = useCallback((deltaTime: number) => {
    updatePlayer(playerRef.current, keys.current, deltaTime)
  }, [keys])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    // 배경
    ctx.fillStyle = '#0d0f1a'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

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
