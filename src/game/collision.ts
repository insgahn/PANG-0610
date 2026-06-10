import { Wire } from './entities/Wire'
import { Ball, splitBall } from './entities/Ball'
import { Player } from './entities/Player'

const SCORE_TABLE: Record<number, number> = { 4: 10, 3: 20, 2: 40, 1: 80 }

interface CollisionResult {
  nextWires: Wire[]
  nextBalls: Ball[]
  scoreGained: number
}

export function resolveCollisions(wires: Wire[], balls: Ball[]): CollisionResult {
  const removedWireIndices = new Set<number>()
  const removedBallIndices = new Set<number>()
  const spawnedBalls: Ball[] = []
  let scoreGained = 0

  for (let wi = 0; wi < wires.length; wi++) {
    if (removedWireIndices.has(wi)) continue
    const wire = wires[wi]

    for (let bi = 0; bi < balls.length; bi++) {
      if (removedBallIndices.has(bi)) continue
      const ball = balls[bi]

      if (checkHit(wire, ball)) {
        removedWireIndices.add(wi)
        removedBallIndices.add(bi)

        scoreGained += SCORE_TABLE[ball.level]
        if (ball.level > 1) {
          spawnedBalls.push(...splitBall(ball))
        }
        break
      }
    }
  }

  const nextWires = wires.filter((_, i) => !removedWireIndices.has(i))
  const nextBalls = [
    ...balls.filter((_, i) => !removedBallIndices.has(i)),
    ...spawnedBalls,
  ]

  return { nextWires, nextBalls, scoreGained }
}

function checkHit(wire: Wire, ball: Ball): boolean {
  if (Math.abs(wire.x - ball.x) > ball.radius) return false
  return ball.y >= wire.top && ball.y <= wire.bottom
}

export function checkPlayerHit(player: Player, balls: Ball[]): boolean {
  for (const ball of balls) {
    const nearestX = Math.max(player.x - player.width / 2, Math.min(ball.x, player.x + player.width / 2))
    const nearestY = Math.max(player.y - player.height / 2, Math.min(ball.y, player.y + player.height / 2))
    const dx = ball.x - nearestX
    const dy = ball.y - nearestY
    if (dx * dx + dy * dy < ball.radius * ball.radius) return true
  }
  return false
}
