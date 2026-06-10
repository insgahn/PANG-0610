# Phase 3 설계 — 게임 캔버스와 플레이어

## 목표 요약

게임화면에 캔버스가 렌더링되고, 플레이어 캐릭터가 화면 하단에 등장하여 `← →` 키로 좌우 이동한다.
공이나 와이어는 아직 없으며, 이동 범위 제한과 부드러운 움직임만 구현한다.

---

## 파일 구조

Phase 3에서 새로 생성 / 수정할 파일입니다.

```
src/
├── components/
│   └── GameScreen/
│       ├── GameScreen.tsx           ← 캔버스 마운트 (수정)
│       └── GameScreen.module.css    ← 캔버스 영역 스타일 (수정)
└── game/
    ├── useGameLoop.ts               ← requestAnimationFrame 루프 훅
    ├── useKeyInput.ts               ← 키 입력 상태 관리 훅
    └── entities/
        └── Player.ts                ← 플레이어 위치·이동 로직
```

> `src/game/` 은 게임 로직 전용 디렉토리입니다. Phase 4 이후 와이어·공 등의 엔티티가 이 안에 추가됩니다.

---

## 캔버스 설계

HTML5 `<canvas>` 를 사용합니다. React 상태로 게임 오브젝트를 관리하면 렌더링 성능이 떨어지므로, 게임 루프는 `requestAnimationFrame` 기반으로 직접 구동합니다.

**캔버스 크기**: `480 × 640` (고정, 세로형 아케이드 비율)
**좌표계**: 좌상단 `(0, 0)`, 우하단 `(480, 640)`

---

## 게임 루프 설계 (`useGameLoop.ts`)

```typescript
// update: 매 프레임 게임 상태 갱신
// draw:   매 프레임 캔버스에 그리기
useGameLoop(canvasRef, update, draw)
```

- `requestAnimationFrame`으로 루프 실행
- 컴포넌트 언마운트 시 루프 정리 (메모리 누수 방지)
- `deltaTime` 계산으로 프레임레이트와 무관하게 일정한 이동 속도 유지

---

## 키 입력 설계 (`useKeyInput.ts`)

`keydown` / `keyup` 이벤트를 구독하여 현재 눌린 키 집합을 `Set<string>`으로 관리합니다.

```typescript
const keys = useKeyInput()  // keys.has('ArrowLeft'), keys.has('ArrowRight')
```

- `keydown` 한 번만 처리하는 방식(`onKeyDown`)이 아닌, **키가 눌린 동안 매 프레임 반응**하는 방식
- Phase 4에서 스페이스바(와이어 발사)도 동일한 훅으로 처리

---

## 플레이어 설계 (`Player.ts`)

```typescript
interface Player {
  x: number       // 중앙 기준 x 좌표
  y: number       // 고정 (캔버스 하단에서 일정 여백)
  width: number   // 32px
  height: number  // 40px
  speed: number   // 220px/초
}
```

**이동 로직**

```
매 프레임:
  ArrowLeft  눌림 → x -= speed × deltaTime
  ArrowRight 눌림 → x += speed × deltaTime
  x 범위 제한: [width/2, CANVAS_WIDTH - width/2]
```

**그리기**
Phase 3에서는 이미지 없이 단색 사각형으로 표현합니다.
- 색상: `rgba(255, 255, 255, 0.85)`
- 크기: `32 × 40`px

---

## 화면 레이아웃

```
┌──────────────────────────────────────┐
│  [메인으로]          [결과보기(임시)] │  ← HUD (기존 유지)
├──────────────────────────────────────┤
│                                      │
│  ┌────────────────────────────────┐  │
│  │                                │  │  캔버스 480×640
│  │                                │  │  (어두운 배경)
│  │                                │  │
│  │                                │  │
│  │                                │  │
│  │           ████                 │  │  ← 플레이어 (흰 사각형)
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

---

## 스타일 방향

- 캔버스 배경: `#0d0f1a` (어두운 단색 — 공과 플레이어가 잘 보이도록)
- 캔버스 테두리: `1px solid rgba(255,255,255,0.1)` 미세한 구분선
- 캔버스는 화면 중앙 정렬, 뷰포트보다 작은 경우 상하 여백으로 자연스럽게 배치

---

## 구현 시 고려사항

**deltaTime 기반 이동**
`requestAnimationFrame` 콜백 간격은 환경마다 다릅니다(60fps, 120fps 등).
`deltaTime = (currentTime - lastTime) / 1000` (초 단위)을 곱해 속도를 일정하게 유지합니다.

**키 입력과 게임 루프 분리**
키 상태(`useKeyInput`)는 이벤트로 즉시 업데이트되고, 게임 루프(`useGameLoop`)는 매 프레임 해당 상태를 읽어 이동량을 계산합니다. 두 훅을 분리하면 Phase 4 이후 조작 확장이 쉽습니다.

**Phase 2 임시 버튼 유지**
`[결과보기 (임시)]` 버튼은 Phase 8까지 그대로 둡니다.
