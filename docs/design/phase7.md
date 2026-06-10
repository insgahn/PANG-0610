# Phase 7 설계 — 피격과 라이프

## 목표 요약

공이 플레이어에 닿으면 라이프가 1 감소한다.
라이프가 0이 되면 게임 오버 화면으로 전환된다.
피격 직후 짧은 무적 시간으로 연속 피격을 방지한다.

---

## 파일 구조

```
src/
└── game/
    └── collision.ts     ← 플레이어-공 충돌 감지 추가 (수정)
src/
└── components/
    └── GameScreen/
        ├── GameScreen.tsx          ← 라이프·무적·게임오버 처리 (수정)
        └── GameScreen.module.css   ← HUD 스타일 추가 (수정)
```

---

## 플레이어-공 충돌 감지

플레이어(사각형)와 공(원)의 충돌은 **AABB-원 교차** 방식으로 판정합니다.

```typescript
// 사각형에서 원 중심까지의 최근접 점을 구한 뒤 거리 비교
function checkPlayerBallCollision(player: Player, ball: Ball): boolean {
  const nearestX = clamp(ball.x, player.x - player.width/2, player.x + player.width/2)
  const nearestY = clamp(ball.y, player.y - player.height/2, player.y + player.height/2)
  const dx = ball.x - nearestX
  const dy = ball.y - nearestY
  return dx * dx + dy * dy < ball.radius * ball.radius
}
```

---

## 라이프 시스템

```typescript
// GameScreen 내부 상태 (useRef)
const livesRef = useRef(3)
const invincibleRef = useRef(0)  // 무적 잔여 시간 (초)
```

**피격 처리 흐름**

```
매 프레임:
  invincibleRef.current = max(0, invincibleRef - deltaTime)

  checkPlayerBallCollision 결과가 true이고 invincible === 0:
    lives -= 1
    invincible = 2.0  (2초 무적)

    if lives === 0:
      onGameOver() 호출 → 게임 오버 화면 전환
```

---

## HUD 표시

화면 상단에 라이프 수를 표시합니다.

```
┌──────────────────────────────────────┐
│  [메인으로]   ♥ ♥ ♥   [결과보기(임시)] │
└──────────────────────────────────────┘
```

- 라이프: `♥` 아이콘 3개, 소진된 라이프는 `♡` (빈 하트)로 표시
- 무적 시간 동안 플레이어 깜빡임 효과 (draw 시 invincible > 0이면 0.5초 주기로 투명도 토글)

---

## `GameScreen.tsx` 변경 내용

**Props 추가**

```typescript
interface GameScreenProps {
  onGoMain: () => void
  onGoResult: () => void
  onGameOver: () => void  // 추가
}
```

**`collision.ts` 추가 함수**

```typescript
export function checkPlayerHit(player: Player, balls: Ball[]): boolean
```

---

## 화면 전환

`onGameOver`는 `App.tsx`에서 `() => setScreen('result')`로 연결합니다.
Phase 8(점수)에서 게임오버/클리어를 구분하는 플래그가 추가될 예정이므로,
지금은 동일한 결과화면으로 전환합니다.

---

## 구현 시 고려사항

**무적 시간 2초**
피격 후 2초간 무적 처리로 연속 피격을 방지합니다.
무적 중에는 플레이어가 깜빡여 시각적으로 상태를 알립니다.

**게임 오버 시 상태 초기화**
화면 전환 후 다시 게임화면으로 돌아올 때를 대비해,
GameScreen이 마운트될 때마다 모든 ref를 초기값으로 재생성합니다.
(현재 구조상 화면 전환 시 컴포넌트가 언마운트·재마운트되므로 자동 처리됩니다.)
