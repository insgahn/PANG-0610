export interface MissionConfig {
  id: number
  title: string
  description: string
  ballCount: number
  ballLevel: number
  timeLimit: number
  speedMultiplier: number
}

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    title: '미션 1',
    description: '입문 — 대 크기 공 2개, 60초',
    ballCount: 2,
    ballLevel: 4,
    timeLimit: 60,
    speedMultiplier: 1.0,
  },
  {
    id: 2,
    title: '미션 2',
    description: '초급 — 대 크기 공 3개, 50초',
    ballCount: 3,
    ballLevel: 4,
    timeLimit: 50,
    speedMultiplier: 1.2,
  },
]
