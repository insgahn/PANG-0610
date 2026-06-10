# Phase 8 설계 — 클리어와 점수

## 목표 요약

모든 공을 없애면 클리어되고, 공 처치 시마다 점수가 쌓인다.
클리어 / 게임오버 결과화면에 최종 점수가 표시된다.

---

## 파일 구조

```
src/
├── game/
│   └── collision.ts              ← scoreGained 반환 추가 (수정)
└── components/
    ├── GameScreen/
    │   └── GameScreen.tsx        ← 점수·클리어 처리 추가 (수정)
    ├── ResultScreen/
    │   ├── ResultScreen.tsx      ← 점수·결과 타입 표시 (수정)
    │   └── ResultScreen.module.css ← 점수 스타일 추가 (수정)
    └── App.tsx                   ← 결과 데이터 전달 (수정)
```

---

## 점수 체계

| 공 크기 | 점수 |
|---------|------|
| 대 (level 4) | 10점 |
| 중 (level 3) | 20점 |
| 소 (level 2) | 40점 |
| 극소 (level 1) | 80점 |

---

## `collision.ts` 변경

`resolveCollisions` 반환값에 `scoreGained` 추가합니다.

```typescript
interface CollisionResult {
  nextWires: Wire[]
  nextBalls: Ball[]
  scoreGained: number
}
```

공이 제거될 때마다 해당 level의 점수를 누적하여 반환합니다.

---

## 클리어 판정

```
매 프레임 update 내:
  if (ballsRef.current.length === 0) → onClear() 호출
```

클리어는 공 배열이 비는 순간 1회만 발생해야 하므로 `clearedRef`로 중복 호출을 방지합니다.

---

## 결과 데이터 전달 구조

`App.tsx`에서 결과 데이터를 state로 관리하고 ResultScreen에 전달합니다.

```typescript
// App.tsx
interface GameResult {
  score: number
  cleared: boolean
}

const [result, setResult] = useState<GameResult>({ score: 0, cleared: false })

// GameScreen → App
onClear={(score) => { setResult({ score, cleared: true });  setScreen('result') }}
onGameOver={(score) => { setResult({ score, cleared: false }); setScreen('result') }}

// ResultScreen
<ResultScreen result={result} onGoMain={...} />
```

---

## `ResultScreen.tsx` 변경

```
┌─────────────────────────────────────┐
│                                     │
│         CLEAR  /  GAME OVER         │  ← cleared 여부에 따라
│                                     │
│   ┌─────────────────────────────┐   │
│   │  점수        12,340          │   │
│   └─────────────────────────────┘   │
│                                     │
│         ┌───────────────┐           │
│         │   메인으로    │           │
│         └───────────────┘           │
│                                     │
└─────────────────────────────────────┘
```

- 클리어 시 타이틀: `CLEAR` (밝은 색)
- 게임오버 시 타이틀: `GAME OVER` (붉은 색)
- 점수: 3자리마다 쉼표 포맷 (`12,340`)

---

## `GameScreen.tsx` 변경 내용

**Props 변경**

```typescript
interface GameScreenProps {
  onGoMain: () => void
  onClear: (score: number) => void    // 추가 (임시 결과보기 버튼 제거)
  onGameOver: (score: number) => void // score 인자 추가
}
```

**점수 HUD 추가**

```
┌──────────────────────────────────────┐
│  [메인으로]   ♥ ♥ ♥     12,340      │
└──────────────────────────────────────┘
```

---

## 구현 시 고려사항

**임시 버튼 제거**
Phase 2에서 추가한 `[결과보기 (임시)]` 버튼을 이 Phase에서 제거합니다.

**클리어 중복 방지**
공 배열이 빈 상태가 여러 프레임 연속될 수 있으므로 `clearedRef = useRef(false)`로 최초 1회만 `onClear`를 호출합니다.

**점수 HUD 리렌더링**
라이프와 동일하게 `useState`로 점수를 관리하여 변경 시 HUD가 즉시 갱신됩니다.
