import { Wire } from './entities/Wire'
import { Ball, splitBall } from './entities/Ball'

interface CollisionResult {
  nextWires: Wire[]
  nextBalls: Ball[]
}

export function resolveCollisions(wires: Wire[], balls: Ball[]): CollisionResult {
  const removedWireIndices = new Set<number>()
  const removedBallIndices = new Set<number>()
  const spawnedBalls: Ball[] = []

  for (let wi = 0; wi < wires.length; wi++) {
    if (removedWireIndices.has(wi)) continue
    const wire = wires[wi]

    for (let bi = 0; bi < balls.length; bi++) {
      if (removedBallIndices.has(bi)) continue
      const ball = balls[bi]

      if (checkHit(wire, ball)) {
        removedWireIndices.add(wi)
        removedBallIndices.add(bi)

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

  return { nextWires, nextBalls }
}

function checkHit(wire: Wire, ball: Ball): boolean {
  if (Math.abs(wire.x - ball.x) > ball.radius) return false
  return ball.y >= wire.top && ball.y <= wire.bottom
}
