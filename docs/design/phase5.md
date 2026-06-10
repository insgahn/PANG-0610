# Phase 5 설계 — 공 등장과 물리

## 목표 요약

공 1개가 화면에 등장해 좌우로 이동하며 벽에서 반사되고,
중력을 받아 바닥에서 튕겨 오른다.

---

## 파일 구조

```
src/
└── game/
    └── entities/
        ├── Player.ts    ← 변경 없음
        ├── Wire.ts      ← 변경 없음
        └── Ball.ts      ← 공 생성·업데이트·그리기 (신규)
src/
└── components/
    └── GameScreen/
        └── GameScreen.tsx  ← 공 상태 추가 (수정)
```

---

## 공 크기 단계

| 단계 | 이름 | 반지름 |
|------|------|--------|
| 4 | 대 | 36px |
| 3 | 중 | 24px |
| 2 | 소 | 16px |
| 1 | 극소 | 10px |

---

## 공 설계 (`Ball.ts`)

```typescript
interface Ball {
  x: number
  y: number
  vx: number      // 수평 속도 (px/초)
  vy: number      // 수직 속도 (px/초, 아래 방향 양수)
  radius: number
  level: number   // 1~4
}
```

**수평 속도 (level별)**

| level | vx |
|-------|----|
| 4 (대) | 120 |
| 3 (중) | 160 |
| 2 (소) | 210 |
| 1 (극소) | 270 |

**물리 상수**
- 중력 가속도: `1800 px/초²`
- 바닥 반사 시 vy: level별 고정 반사 속도로 설정 (매 바운스마다 일정한 높이 유지)

| level | 반사 vy (위쪽, 음수) |
|-------|---------------------|
| 4 (대) | -620 |
| 3 (중) | -580 |
| 2 (소) | -540 |
| 1 (극소) | -500 |

> 중력 누적 대신 바닥 반사 시 고정 속도를 부여하는 방식으로 일정한 바운스 높이를 보장합니다.

**충돌 경계**
- 좌·우 벽: `x - radius <= 0` / `x + radius >= CANVAS_WIDTH` → vx 반전
- 바닥: `y + radius >= CANVAS_HEIGHT` → vy를 고정 반사 속도로 설정
- 천장: `y - radius <= 0` → vy 반전 (튕김)

**초기 배치 (Phase 5)**
- 위치: 화면 상단 중앙 `(CANVAS_WIDTH / 2, 80)`
- 크기: 대 (level 4)
- 방향: 오른쪽 `vx = +120`, `vy = 0`

**그리기**
- 단색 원
- level별 색상

| level | 색상 |
|-------|------|
| 4 (대) | `rgba(255, 100, 100, 0.9)` |
| 3 (중) | `rgba(255, 160, 60, 0.9)` |
| 2 (소) | `rgba(100, 220, 100, 0.9)` |
| 1 (극소) | `rgba(100, 180, 255, 0.9)` |

---

## `GameScreen.tsx` 변경 내용

```typescript
const ballsRef = useRef<Ball[]>([createBall()])

// update 내
updateBalls(ballsRef.current, deltaTime)

// draw 내
drawBalls(ctx, ballsRef.current)
```

---

## 구현 시 고려사항

**고정 반사 속도 방식**
중력만 누적하면 바운스 높이가 점점 낮아집니다.
바닥 충돌 시 `vy`를 level별 고정값으로 재설정하면 매번 같은 높이로 튕겨 게임 예측성이 높아집니다.

**Phase 6 확장 대비**
`Ball` 배열은 Phase 6(와이어 충돌)에서 그대로 참조합니다.
분열 시 `Ball[]`에 새 공을 push하는 방식으로 확장합니다.
