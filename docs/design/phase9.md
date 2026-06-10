# Phase 9 설계 — 미션 1 완성

## 목표 요약

`mission1.md` 기획서 그대로 미션 1을 처음부터 끝까지 플레이할 수 있게 합니다.

- 공 2개(대) 시작, 60초 제한 시간
- 타임 오버 처리
- 타임 보너스 + 퍼펙트 보너스
- 등급 판정 (S / A / B / C)
- 튜토리얼 안내 메시지 3단계

---

## 파일 구조

```
src/
├── game/
│   └── entities/
│       └── Ball.ts              ← createBall 초기 위치 오버로드 (기존 수정)
└── components/
    ├── GameScreen/
    │   ├── GameScreen.tsx        ← 공 2개 시작, 타이머, 보너스, 튜토리얼 메시지 (수정)
    │   └── GameScreen.module.css ← 타이머 HUD, 튜토리얼 메시지 스타일 (수정)
    └── ResultScreen/
        ├── ResultScreen.tsx      ← 등급 표시 추가 (수정)
        └── ResultScreen.module.css ← 등급 스타일 추가 (수정)
```

`App.tsx`의 `GameResult` 인터페이스에 `grade` 필드 추가:

```typescript
export interface GameResult {
  score: number
  cleared: boolean
  grade: 'S' | 'A' | 'B' | 'C' | null  // 클리어 시만 값 있음
}
```

---

## 공 초기 배치

공 2개를 화면 상단 좌·우에 서로 반대 방향으로 배치합니다.

```
createBall(4, CANVAS_WIDTH * 0.25, 80,  1)   // 왼쪽, 오른쪽으로 이동
createBall(4, CANVAS_WIDTH * 0.75, 80, -1)   // 오른쪽, 왼쪽으로 이동
```

`createBall`의 세 번째 인자(`dirX`)는 이미 구현되어 있으므로 호출부만 변경합니다.

---

## 제한 시간

```
timeLeftRef: useRef(60)   // 초 단위

매 프레임: timeLeftRef.current -= deltaTime
timeLeftRef.current가 0 이하 → 타임 오버 처리
  - 라이프 1 감소, 타이머 리셋(60초), 공 초기화
  - 라이프 0이면 게임 오버
```

HUD에 남은 시간을 정수(올림)로 표시합니다.

```
┌──────────────────────────────────────────────┐
│  [메인으로]   ♥ ♥ ♥    ⏱ 58    12,340      │
└──────────────────────────────────────────────┘
```

---

## 보너스 점수

클리어 시 기본 점수에 아래를 합산합니다.

| 보너스 종류 | 조건 | 계산식 |
|------------|------|--------|
| 타임 보너스 | 항상 | `남은 시간(정수) × 100` |
| 퍼펙트 보너스 | 피격 횟수 0 | 위 합계 × 2 |

예시: 기본 점수 1,600, 남은 시간 42초, 무피격  
→ 타임 보너스 4,200 → 합계 5,800 → 퍼펙트 × 2 → **11,600점**

`hitCountRef: useRef(0)` 으로 피격 횟수를 추적합니다.

---

## 등급 판정

클리어 시 **최종 점수**를 기준으로 판정합니다.

| 등급 | 조건 |
|------|------|
| S | 15,000점 이상 |
| A | 10,000점 이상 |
| B | 5,000점 이상 |
| C | 그 외 클리어 |

게임 오버 시 등급은 `null`입니다.

---

## 타임 오버 처리 흐름

```
timeLeft ≤ 0
  → livesRef.current -= 1
  → setLives(livesRef.current)
  → livesRef.current <= 0 → onGameOver(score)
  → 그 외 → 타이머 리셋(60) + 공 재배치 + 와이어 초기화
```

타임 오버 시 공과 와이어를 초기 상태로 돌립니다. 점수는 유지됩니다.

---

## 튜토리얼 메시지

캔버스 위에 오버레이 텍스트로 표시합니다. 한 번 표시된 메시지는 다시 나오지 않습니다.

| 단계 | 트리거 | 메시지 | 표시 시간 |
|------|--------|--------|-----------|
| 1 | 게임 시작 직후 | `← → 키로 이동, 스페이스바로 와이어 발사!` | 3초 |
| 2 | 첫 번째 공 분열 시 | `공이 둘로 나뉩니다. 작은 공을 모두 없애세요!` | 3초 |
| 3 | 극소(level 1) 공만 남았을 때 | `거의 다 왔어요! 마지막 공을 제거하세요.` | 3초 |

```typescript
tutorialRef = useRef({
  step1Shown: false,
  step2Shown: false,
  step3Shown: false,
  message: '',
  timer: 0,
})
```

메시지가 있는 동안 `tutorialRef.timer`를 감소시키고, 0이 되면 `message`를 비웁니다.

---

## `ResultScreen` 변경

등급 행을 추가합니다.

```
┌─────────────────────────────┐
│  CLEAR                      │
│                             │
│  점수        11,600         │
│  등급        S              │
│                             │
│        [메인으로]           │
└─────────────────────────────┘
```

- 게임 오버 시 등급 행은 표시하지 않습니다.
- 등급별 색상: S = 금색, A = 은색, B = 하늘색, C = 흰색

---

## 구현 시 고려사항

**타이머 정밀도**
`deltaTime` 누적이므로 정확히 60.00초가 아닐 수 있습니다. `Math.ceil(timeLeftRef.current)` 로 HUD에 표시하고, `timeLeftRef.current <= 0` 에서 타임 오버를 처리합니다.

**첫 번째 분열 트리거**
`resolveCollisions` 반환 직후 공 개수가 증가한 시점을 감지합니다. `prevBallCountRef`와 비교하여 공 수가 늘어났을 때 step2 메시지를 한 번만 표시합니다.

**극소 공만 남은 상태 감지**
매 프레임 `ballsRef.current.every(b => b.level === 1)` 로 확인합니다.

**클리어 시 보너스 계산 순서**
```
finalScore = scoreRef.current
           + Math.ceil(timeLeftRef.current) * 100   // 타임 보너스
finalScore = hitCountRef.current === 0
           ? finalScore * 2                          // 퍼펙트
           : finalScore
```
