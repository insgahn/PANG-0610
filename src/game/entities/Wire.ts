import { Player } from './Player'

export interface Wire {
  x: number
  top: number
  bottom: number
  width: number
  speed: number
}

export function spawnWire(player: Player): Wire {
  return {
    x: player.x,
    bottom: player.y - player.height / 2,
    top: player.y - player.height / 2,
    width: 4,
    speed: 600,
  }
}

export function updateWires(wires: Wire[], deltaTime: number): Wire[] {
  return wires
    .map(w => ({ ...w, top: w.top - w.speed * deltaTime }))
    .filter(w => w.top > 0)
}

export function drawWires(ctx: CanvasRenderingContext2D, wires: Wire[]): void {
  ctx.save()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  for (const w of wires) {
    ctx.beginPath()
    ctx.moveTo(w.x, w.top)
    ctx.lineTo(w.x, w.bottom)
    ctx.stroke()
  }
  ctx.restore()
}
