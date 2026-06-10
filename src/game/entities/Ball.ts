import { CANVAS_WIDTH, CANVAS_HEIGHT } from './Player'

export interface Ball {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  level: number
}

const RADIUS: Record<number, number> = { 4: 36, 3: 24, 2: 16, 1: 10 }
const SPEED_X: Record<number, number> = { 4: 120, 3: 160, 2: 210, 1: 270 }
const BOUNCE_VY: Record<number, number> = { 4: -1800, 3: -1750, 2: -1700, 1: -1650 }
const COLORS: Record<number, string> = {
  4: 'rgba(255, 100, 100, 0.9)',
  3: 'rgba(255, 160, 60, 0.9)',
  2: 'rgba(100, 220, 100, 0.9)',
  1: 'rgba(100, 180, 255, 0.9)',
}

const GRAVITY = 1800

export function createBall(
  level = 4,
  x = CANVAS_WIDTH / 2,
  y = 80,
  dirX = 1,
): Ball {
  return {
    x,
    y,
    vx: SPEED_X[level] * dirX,
    vy: 0,
    radius: RADIUS[level],
    level,
  }
}

export function updateBalls(balls: Ball[], deltaTime: number): void {
  for (const b of balls) {
    b.vy += GRAVITY * deltaTime
    b.x += b.vx * deltaTime
    b.y += b.vy * deltaTime

    // 좌·우 벽 반사
    if (b.x - b.radius <= 0) {
      b.x = b.radius
      b.vx = Math.abs(b.vx)
    } else if (b.x + b.radius >= CANVAS_WIDTH) {
      b.x = CANVAS_WIDTH - b.radius
      b.vx = -Math.abs(b.vx)
    }

    // 바닥 반사
    if (b.y + b.radius >= CANVAS_HEIGHT) {
      b.y = CANVAS_HEIGHT - b.radius
      b.vy = BOUNCE_VY[b.level]
    }

    // 천장 반사
    if (b.y - b.radius <= 0) {
      b.y = b.radius
      b.vy = Math.abs(b.vy)
    }
  }
}

export function splitBall(ball: Ball): Ball[] {
  const newLevel = ball.level - 1
  const left = createBall(newLevel, ball.x, ball.y, -1)
  const right = createBall(newLevel, ball.x, ball.y, +1)
  left.vy = BOUNCE_VY[newLevel]
  right.vy = BOUNCE_VY[newLevel]
  return [left, right]
}

export function drawBalls(ctx: CanvasRenderingContext2D, balls: Ball[]): void {
  for (const b of balls) {
    ctx.beginPath()
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2)
    ctx.fillStyle = COLORS[b.level]
    ctx.fill()
  }
}
