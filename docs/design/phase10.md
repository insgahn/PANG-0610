# Phase 10 설계 — 미션 선택과 진행 저장

## 목표 요약

미션 선택 화면을 추가하고, 클리어 기록과 최고 점수를 localStorage에 저장합니다.
미션 1 클리어 시 미션 2가 해금되며, 미션 2는 미션 1보다 난이도가 높습니다.

---

## 파일 구조

```
src/
├── game/
│   └── missionConfig.ts          ← 신규: 미션별 설정(공 수, 제한시간, 속도배율 등)
├── hooks/
│   └── useSaveData.ts            ← 신규: localStorage 읽기/쓰기 훅
└── components/
    ├── MainScreen/
    │   └── MainScreen.tsx        ← '미션 선택' 버튼 실제 동작 연결 (수정)
    ├── MissionScreen/
    │   ├── MissionScreen.tsx     ← 신규: 미션 선택 화면
    │   └── MissionScreen.module.css ← 신규
    └── GameScreen/
        └── GameScreen.tsx        ← missionConfig를 props로 받아 동작 (수정)
App.tsx                           ← 'mission' 화면 상태 추가 (수정)
```

---

## 화면 상태 추가

```typescript
type Screen = 'main' | 'mission' | 'game' | 'result'
```

전환 흐름:
```
main → mission → game → result → main
            ↑                      ↓
            └──────────────────────┘
```

---

## 미션 설정 (`missionConfig.ts`)

```typescript
export interface MissionConfig {
  id: number
  title: string          // "미션 1", "미션 2"
  description: string    // 한 줄 설명
  ballCount: number      // 시작 공 수
  ballLevel: number      // 시작 공 크기 (4=대)
  timeLimit: number      // 제한 시간(초)
  speedMultiplier: number // 공 속도 배율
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
```

`speedMultiplier`는 `Ball.ts`의 `SPEED_X` 값에 곱해 적용합니다.

---

## 저장 데이터 구조 (`useSaveData.ts`)

```typescript
interface MissionSave {
  cleared: boolean
  bestScore: number
  bestGrade: 'S' | 'A' | 'B' | 'C' | null
}

interface SaveData {
  missions: Record<number, MissionSave>  // { 1: {...}, 2: {...} }
}
```

localStorage 키: `'pang_save'`

```typescript
export function useSaveData() {
  // load(): SaveData 읽기 (없으면 초기값 반환)
  // save(missionId, score, grade): 클리어 기록 갱신
  // isUnlocked(missionId): 해금 여부 반환
}
```

해금 규칙:
- 미션 1: 항상 해금
- 미션 2: 미션 1 클리어 시 해금 (`missions[1].cleared === true`)

---

## 미션 선택 화면 레이아웃

```
┌──────────────────────────────────────────┐
│                                          │
│            MISSION SELECT                │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  미션 1                            │  │
│  │  입문 — 대 크기 공 2개, 60초       │  │
│  │  최고점수: 11,600    등급: S        │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  🔒 미션 2  (잠금)                 │  │  ← 미션 1 미클리어 시
│  │  초급 — 대 크기 공 3개, 50초       │  │
│  └────────────────────────────────────┘  │
│                                          │
│           [뒤로가기]                     │
│                                          │
└──────────────────────────────────────────┘
```

- 잠긴 미션: 반투명 + 잠금 아이콘, 클릭 불가
- 클리어된 미션: 최고 점수 + 등급 표시
- 미클리어 미션: "도전!" 표시
- 키보드 ↑↓ 이동, Enter 선택, ESC 뒤로가기 (MainScreen과 동일한 패턴)

---

## `GameScreen` props 변경

```typescript
interface GameScreenProps {
  mission: MissionConfig     // 추가
  onGoMain: () => void
  onClear: (score: number, grade: Grade) => void
  onGameOver: (score: number) => void
}
```

`GameScreen` 내부에서 `mission.ballCount`, `mission.timeLimit`, `mission.speedMultiplier`를 사용합니다.

`Ball.ts`의 `createBall`에 `speedMultiplier` 인자를 추가하거나, `GameScreen`에서 생성 후 `vx`에 배율을 곱합니다.

---

## `App.tsx` 변경

```typescript
const [screen, setScreen] = useState<Screen>('main')
const [selectedMission, setSelectedMission] = useState<MissionConfig>(MISSIONS[0])
const [result, setResult] = useState<GameResult>(...)

// 클리어 시 저장
onClear={(score, grade) => {
  saveData.save(selectedMission.id, score, grade)
  setResult({ score, cleared: true, grade })
  setScreen('result')
}}
```

---

## `MainScreen` 변경

`미션 선택` 버튼이 현재 "준비 중" 모달을 띄우는데, 이를 `onMission()` 콜백으로 교체합니다.

---

## 결과화면 → 메인 또는 재도전

현재 결과화면은 메인으로만 돌아갑니다. 이번 Phase에서 **재도전** 버튼도 추가합니다.

```
[재도전]   [메인으로]
```

`onRetry` 콜백 추가: 같은 미션을 처음부터 다시 시작합니다.

---

## 구현 시 고려사항

**속도 배율 적용**
`GameScreen`에서 `initialBalls()`로 공을 생성한 뒤 `ball.vx *= mission.speedMultiplier`를 적용하는 방식이 `Ball.ts`를 최소한으로 변경합니다.

**새로고침 후 저장 유지**
localStorage는 탭을 닫아도 유지됩니다. `useSaveData`는 `useState` 없이 단순 함수로 구현해 렌더링 사이드이펙트를 피합니다.

**미션 선택에서 게임 재진입 시 초기화**
`GameScreen`은 `key={selectedMission.id}`를 부여해 미션이 바뀌면 컴포넌트 전체가 리마운트되도록 합니다 (ref 초기화 포함).
