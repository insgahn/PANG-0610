import { useRef, useCallback, useState } from 'react'
import MenuButton from '../ui/MenuButton'
import { useKeyInput } from '../../game/useKeyInput'
import { useGameLoop } from '../../game/useGameLoop'
import { createPlayer, updatePlayer, drawPlayer, CANVAS_WIDTH, CANVAS_HEIGHT } from '../../game/entities/Player'
import { Wire, spawnWire, updateWires, drawWires } from '../../game/entities/Wire'
import { Ball, createBall, updateBalls, drawBalls } from '../../game/entities/Ball'
import { resolveCollisions, checkPlayerHit } from '../../game/collision'
import { MissionConfig } from '../../game/missionConfig'
import styles from './GameScreen.module.css'

const MAX_LIVES = 3
const INVINCIBLE_DURATION = 2.0

type Grade = 'S' | 'A' | 'B' | 'C'

function calcGrade(score: number): Grade {
  if (score >= 15000) return 'S'
  if (score >= 10000) return 'A'
  if (score >= 5000) return 'B'
  return 'C'
}

function initialBalls(mission: MissionConfig): Ball[] {
  const positions = [0.25, 0.5, 0.75]
  const dirs = [1, -1, 1]
  return Array.from({ length: mission.ballCount }, (_, i) => {
    const x = CANVAS_WIDTH * positions[i % positions.length]
    const ball = createBall(mission.ballLevel, x, 80, dirs[i % dirs.length])
    ball.vx *= mission.speedMultiplier
    return ball
  })
}

interface TutorialState {
  step1Shown: boolean
  step2Shown: boolean
  step3Shown: boolean
  message: string
  timer: number
}

interface GameScreenProps {
  mission: MissionConfig
  onGoMain: () => void
  onClear: (score: number, grade: Grade) => void
  onGameOver: (score: number) => void
}

export default function GameScreen({ mission, onGoMain, onClear, onGameOver }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keys = useKeyInput()
  const playerRef = useRef(createPlayer())
  const wiresRef = useRef<Wire[]>([])
  const ballsRef = useRef<Ball[]>(initialBalls(mission))
  const fireCooldownRef = useRef(0)
  const livesRef = useRef(MAX_LIVES)
  const invincibleRef = useRef(0)
  const scoreRef = useRef(0)
  const clearedRef = useRef(false)
  const timeLeftRef = useRef(mission.timeLimit)
  const hitCountRef = useRef(0)
  const prevBallCountRef = useRef(ballsRef.current.length)
  const tutorialRef = useRef<TutorialState>({
    step1Shown: false,
    step2Shown: false,
    step3Shown: false,
    message: '',
    timer: 0,
  })

  const [lives, setLives] = useState(MAX_LIVES)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(mission.timeLimit)
  const [tutorialMessage, setTutorialMessage] = useState('')

  function showTutorial(message: string) {
    tutorialRef.current.message = message
    tutorialRef.current.timer = 3
    setTutorialMessage(message)
  }

  function resetStage() {
    ballsRef.current = initialBalls(mission)
    wiresRef.current = []
    timeLeftRef.current = mission.timeLimit
    prevBallCountRef.current = ballsRef.current.length
    setTimeLeft(mission.timeLimit)
  }

  const update = useCallback((deltaTime: number) => {
    if (clearedRef.current) return
    const player = playerRef.current
    const tutorial = tutorialRef.current

    if (!tutorial.step1Shown) {
      tutorial.step1Shown = true
      showTutorial('← → 키로 이동, 스페이스바로 와이어 발사!')
    }

    updatePlayer(player, keys.current, deltaTime)

    fireCooldownRef.current = Math.max(0, fireCooldownRef.current - deltaTime)
    if (keys.current.has(' ') && fireCooldownRef.current === 0) {
      wiresRef.current = [...wiresRef.current, spawnWire(player)]
      fireCooldownRef.current = 0.1
    }

    wiresRef.current = updateWires(wiresRef.current, deltaTime)
    updateBalls(ballsRef.current, deltaTime)

    const prevCount = prevBallCountRef.current
    const { nextWires, nextBalls, scoreGained } = resolveCollisions(wiresRef.current, ballsRef.current)
    wiresRef.current = nextWires
    ballsRef.current = nextBalls
    prevBallCountRef.current = nextBalls.length

    if (scoreGained > 0) {
      scoreRef.current += scoreGained
      setScore(scoreRef.current)
    }

    if (!tutorial.step2Shown && nextBalls.length > prevCount) {
      tutorial.step2Shown = true
      showTutorial('공이 둘로 나뉩니다. 작은 공을 모두 없애세요!')
    }

    if (!tutorial.step3Shown && nextBalls.length > 0 && nextBalls.every(b => b.level === 1)) {
      tutorial.step3Shown = true
      showTutorial('거의 다 왔어요! 마지막 공을 제거하세요.')
    }

    if (tutorial.timer > 0) {
      tutorial.timer -= deltaTime
      if (tutorial.timer <= 0) {
        tutorial.message = ''
        tutorial.timer = 0
        setTutorialMessage('')
      }
    }

    // 클리어 판정
    if (ballsRef.current.length === 0) {
      clearedRef.current = true
      const timeBonus = Math.ceil(timeLeftRef.current) * 100
      let finalScore = scoreRef.current + timeBonus
      if (hitCountRef.current === 0) finalScore *= 2
      const grade = calcGrade(finalScore)
      onClear(finalScore, grade)
      return
    }

    // 제한 시간
    timeLeftRef.current -= deltaTime
    setTimeLeft(Math.ceil(Math.max(0, timeLeftRef.current)))

    if (timeLeftRef.current <= 0) {
      livesRef.current -= 1
      setLives(livesRef.current)
      if (livesRef.current <= 0) {
        onGameOver(scoreRef.current)
        return
      }
      resetStage()
      return
    }

    // 피격 판정
    invincibleRef.current = Math.max(0, invincibleRef.current - deltaTime)
    if (invincibleRef.current === 0 && checkPlayerHit(player, ballsRef.current)) {
      livesRef.current -= 1
      hitCountRef.current += 1
      setLives(livesRef.current)
      invincibleRef.current = INVINCIBLE_DURATION
      if (livesRef.current <= 0) {
        onGameOver(scoreRef.current)
      }
    }
  }, [keys, mission, onClear, onGameOver])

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

    const blink = invincibleRef.current > 0 && Math.floor(invincibleRef.current / 0.15) % 2 === 0
    if (!blink) drawPlayer(ctx, playerRef.current)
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
        <div className={styles.timer}>
          <span className={timeLeft <= 10 ? styles.timerUrgent : styles.timerNormal}>
            ⏱ {timeLeft}
          </span>
        </div>
        <div className={styles.score}>{score.toLocaleString()}</div>
      </div>

      <div className={styles.canvasWrapper}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className={styles.canvas}
        />
        {tutorialMessage && (
          <div className={styles.tutorialMessage}>{tutorialMessage}</div>
        )}
      </div>
    </div>
  )
}
