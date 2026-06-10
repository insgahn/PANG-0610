export const CANVAS_WIDTH = 480
export const CANVAS_HEIGHT = 580

export interface Player {
  x: number
  y: number
  width: number
  height: number
  speed: number
}

export function createPlayer(): Player {
  const width = 32
  const height = 40
  return {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT - height / 2 - 16,
    width,
    height,
    speed: 220,
  }
}

export function updatePlayer(player: Player, keys: Set<string>, deltaTime: number): void {
  if (keys.has('ArrowLeft')) {
    player.x -= player.speed * deltaTime
  }
  if (keys.has('ArrowRight')) {
    player.x += player.speed * deltaTime
  }

  const minX = player.width / 2
  const maxX = CANVAS_WIDTH - player.width / 2
  if (player.x < minX) player.x = minX
  if (player.x > maxX) player.x = maxX
}

export function drawPlayer(ctx: CanvasRenderingContext2D, player: Player): void {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
  ctx.fillRect(
    player.x - player.width / 2,
    player.y - player.height / 2,
    player.width,
    player.height,
  )
}
