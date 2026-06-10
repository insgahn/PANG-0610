# Phase 2 설계 — 화면 전환 구조

## 목표 요약

메인 → 게임화면 → 결과화면 → 메인으로 이어지는 화면 흐름을 완성한다.
게임 요소는 아직 없으며, 각 화면의 뼈대(skeleton)와 전환 로직만 구현한다.

---

## 파일 구조

Phase 2에서 새로 생성할 파일은 아래와 같습니다.

```
src/
├── App.tsx                          ← 화면 상태 관리 추가 (수정)
├── components/
│   ├── MainScreen/
│   │   └── MainScreen.tsx           ← onStart prop 연결 (수정)
│   ├── GameScreen/
│   │   ├── GameScreen.tsx           ← 게임화면 skeleton
│   │   └── GameScreen.module.css
│   └── ResultScreen/
│       ├── ResultScreen.tsx         ← 결과화면 skeleton
│       └── ResultScreen.module.css
```

---

## 화면 상태 설계

화면 전환 상태는 `App.tsx`에서 중앙 관리합니다.

```typescript
type Screen = 'main' | 'game' | 'result'

const [screen, setScreen] = useState<Screen>('main')
```

**전환 흐름**

```
main
 └─ [게임 시작] → game
                    └─ [메인으로] → main
                    └─ [결과화면으로*] → result  (* Phase 8에서 실제 연결)
result
 └─ [메인으로] → main
```

> Phase 2에서 게임 → 결과 전환은 게임화면 내 임시 버튼으로 테스트용으로만 제공합니다.

---

## 컴포넌트 설계

### `App.tsx` (수정)

```typescript
type Screen = 'main' | 'game' | 'result'

const [screen, setScreen] = useState<Screen>('main')

// 각 화면에 전환 콜백을 props로 전달
{screen === 'main'   && <MainScreen onStart={() => setScreen('game')} />}
{screen === 'game'   && <GameScreen onGoMain={() => setScreen('main')} onGoResult={() => setScreen('result')} />}
{screen === 'result' && <ResultScreen onGoMain={() => setScreen('main')} />}
```

---

### `MainScreen.tsx` (수정)

`게임 시작` 버튼의 동작을 "준비 중 모달"에서 `onStart()` 호출로 교체합니다.

**변경되는 Props**

```typescript
interface MainScreenProps {
  onStart: () => void
}
```

**변경되는 버튼 동작**

| 버튼 | Phase 1 | Phase 2 |
|------|---------|---------|
| 게임 시작 | "준비 중" 모달 | `onStart()` 호출 → 게임화면 전환 |
| 미션 선택 | "준비 중" 모달 | 변경 없음 (Phase 10에서 구현) |
| 게임 종료 | 종료 확인 모달 | 변경 없음 |

---

### `GameScreen.tsx` (신규)

게임이 실행될 화면의 뼈대입니다. Phase 3부터 이 화면 안에 캔버스와 게임 요소가 추가됩니다.

**Props**

```typescript
interface GameScreenProps {
  onGoMain: () => void
  onGoResult: () => void  // Phase 8 전까지는 테스트용 임시 버튼에 연결
}
```

**화면 구성**

```
┌─────────────────────────────────────┐
│  [메인으로]              [결과보기*] │  ← 상단 HUD 영역 (임시 버튼)
│                                     │
│                                     │
│         (게임 캔버스 영역)           │  ← Phase 3부터 채워짐
│           준비 중...                 │
│                                     │
│                                     │
└─────────────────────────────────────┘
* [결과보기]는 Phase 2 테스트용 임시 버튼 — Phase 8 이후 제거
```

---

### `ResultScreen.tsx` (신규)

클리어 또는 게임 오버 후 보여줄 결과 화면의 뼈대입니다.

**Props**

```typescript
interface ResultScreenProps {
  onGoMain: () => void
}
```

**화면 구성**

```
┌─────────────────────────────────────┐
│                                     │
│            RESULT                   │
│                                     │
│         점수   -----                │  ← Phase 8에서 실제 점수 연결
│         등급   -----                │  ← Phase 9에서 실제 등급 연결
│                                     │
│         ┌───────────────┐           │
│         │   메인으로    │           │
│         └───────────────┘           │
│                                     │
└─────────────────────────────────────┘
```

---

## 스타일 방향

- 기존 Apple Liquid Glass 스타일 일관되게 유지
- `GameScreen`: 배경은 메인화면과 동일한 그라디언트, 중앙에 "준비 중" 텍스트
- `ResultScreen`: 메인화면과 동일한 배경, 결과 항목은 Glass 카드로 표현
- 화면 전환 시 별도 애니메이션 없음 (Phase 11에서 추가 검토)

---

## 구현 시 고려사항

**화면 전환 단방향 흐름 유지**
상태는 오직 `App.tsx`에서만 변경하며, 각 화면 컴포넌트는 콜백(props)을 받아 호출할 뿐 직접 상태를 조작하지 않습니다.

**테스트용 임시 버튼 표시**
`[결과보기]` 버튼은 Phase 2에서만 쓰이는 임시 요소임을 코드 주석으로 명시합니다.
Phase 8에서 실제 클리어/게임오버 로직으로 대체된 후 제거합니다.

**키보드 내비게이션 범위**
Phase 2에서는 메인화면의 키보드 내비게이션만 유지합니다.
GameScreen·ResultScreen의 키보드 조작은 해당 Phase에서 추가합니다.
