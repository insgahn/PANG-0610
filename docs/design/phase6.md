# Phase 6 설계 — 와이어로 공 터뜨리기

## 목표 요약

와이어가 공에 닿으면 공이 두 개의 작은 공으로 분열한다.
극소(level 1) 공은 맞으면 완전히 제거된다.

---

## 파일 구조

```
src/
└── game/
    ├── entities/
    │   ├── Ball.ts     ← splitBall 함수 추가 (수정)
    │   └── Wire.ts     ← 변경 없음
    └── collision.ts    ← 충돌 감지 로직 (신규)
src/
└── components/
    └── GameScreen/
        └── GameScreen.tsx  ← 충돌 처리 추가 (수정)
```

---

## 충돌 감지 설계 (`collision.ts`)

와이어(수직 선분)와 공(원)의 충돌은 **점-원 거리** 방식으로 판정합니다.

```typescript
// 와이어 x좌표와 공 중심의 수평 거리가 반지름 이내이고,
// 공 중심 y가 와이어의 top ~ bottom 범위 안에 있으면 충돌
function checkWireBallCollision(wire: Wire, ball: Ball): boolean {
  const dx = Math.abs(wire.x - ball.x)
  if (dx > ball.radius) return false
  return ball.y >= wire.top && ball.y <= wire.bottom
}
```

**충돌 처리 흐름**

```
매 프레임:
  wires × balls 조합 전체 검사
  충돌 발생 시:
    - 해당 wire 제거
    - 해당 ball 제거
    - ball.level > 1 이면 → splitBall()로 작은 공 2개 생성
    - ball.level === 1 이면 → 그냥 제거
```

---

## 공 분열 설계 (`Ball.ts` 추가)

```typescript
function splitBall(ball: Ball): Ball[] {
  const newLevel = ball.level - 1
  return [
    createBall(newLevel, ball.x, ball.y, -1),  // 왼쪽으로
    createBall(newLevel, ball.x, ball.y, +1),  // 오른쪽으로
  ]
}
```

분열된 공의 초기 `vy`는 위쪽 방향 고정값(`BOUNCE_VY[newLevel]`)으로 설정해 자연스럽게 퍼지도록 합니다.

---

## `GameScreen.tsx` 변경 내용

```typescript
import { resolveCollisions } from '../../game/collision'

// update 내
const { nextBalls, nextWires } = resolveCollisions(wiresRef.current, ballsRef.current)
wiresRef.current = nextWires
ballsRef.current = nextBalls
```

충돌 결과를 반환값으로 받아 교체하는 방식으로 상태를 갱신합니다.

---

## 구현 시 고려사항

**한 프레임에 복수 충돌**
와이어 여러 개가 동시에 같은 공에 닿을 수 있습니다.
충돌 처리 순서: 와이어 인덱스 순으로 처리하되, 이미 제거된 공/와이어는 건너뜁니다.

**분열 직후 재충돌 방지**
분열로 생성된 공은 같은 프레임에 충돌 검사를 받지 않습니다.
`resolveCollisions`가 반환하는 새 공 배열은 다음 프레임부터 검사합니다.

**Phase 7 확장 대비**
`resolveCollisions`의 반환값에 `scoreGained` 필드를 추가할 예정입니다.
Phase 8(점수)에서 이 값을 누적하는 방식으로 확장합니다.
