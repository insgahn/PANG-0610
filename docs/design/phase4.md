# Phase 4 설계 — 와이어 발사

## 목표 요약

스페이스바를 누르면 플레이어 위치에서 와이어가 위로 뻗어나가고,
천장에 닿으면 사라진다. 와이어가 존재하는 동안 재발사는 불가하다.

---

## 파일 구조

Phase 4에서 새로 생성 / 수정할 파일입니다.

```
src/
└── game/
    ├── useGameLoop.ts               ← 변경 없음
    ├── useKeyInput.ts               ← 변경 없음
    └── entities/
        ├── Player.ts                ← 변경 없음
        └── Wire.ts                  ← 와이어 생성·업데이트·그리기 (신규)
src/
└── components/
    └── GameScreen/
        └── GameScreen.tsx           ← 와이어 상태 추가 (수정)
```

---

## 와이어 설계 (`Wire.ts`)

```typescript
interface Wire {
  x: number       // 플레이어 중앙 x (발사 시 고정)
  top: number     // 와이어 상단 y (매 프레임 위로 이동)
  bottom: number  // 플레이어 상단 y (발사 시 고정)
  width: number   // 4px
  speed: number   // 600px/초
  active: boolean // false면 존재하지 않음
}
```

**와이어 동작 흐름**

```
스페이스바 입력 + wire.active === false
  → wire 생성: x = player.x, bottom = player.y - player.height/2, top = bottom

매 프레임 (wire.active === true):
  → wire.top -= speed × deltaTime
  → wire.top <= 0 이면 wire.active = false (천장 도달 → 제거)
```

**그리기**
- 얇은 수직선: `x = wire.x`, `y: wire.top ~ wire.bottom`
- 색상: `rgba(255, 255, 255, 0.9)`
- 선 두께: `4px`

---

## 입력 처리 변경

`useKeyInput`은 키가 눌린 동안 매 프레임 `true`를 반환합니다.
스페이스바는 **누르는 순간 1회만** 발사해야 하므로 별도 처리가 필요합니다.

```
이전 프레임: Space 안 눌림
현재 프레임: Space 눌림  → 발사 (1회)

이전 프레임: Space 눌림
현재 프레임: Space 눌림  → 아무것도 안 함 (누르고 있는 중)
```

`GameScreen.tsx` 내부에서 `prevKeys` ref를 두어 이전 프레임과 비교합니다.

---

## `GameScreen.tsx` 변경 내용

```typescript
const wireRef = useRef<Wire>(createWire())
const prevSpaceRef = useRef(false)   // 이전 프레임 스페이스바 상태

// update 함수 내
const spaceNow = keys.current.has(' ')
if (spaceNow && !prevSpaceRef.current && !wire.active) {
  fireWire(wire, player)  // 와이어 생성
}
prevSpaceRef.current = spaceNow

updateWire(wire, deltaTime)
```

---

## 화면 레이아웃

```
┌──────────────────────────────────┐
│  [메인으로]       [결과보기(임시)] │
├──────────────────────────────────┤
│                                  │
│            │                     │  ← 와이어 (플레이어 위로 뻗음)
│            │                     │
│            │                     │
│                                  │
│          ████                    │  ← 플레이어
└──────────────────────────────────┘
```

---

## 구현 시 고려사항

**와이어 1개 제한**
`wire.active`가 `true`인 동안 스페이스바를 눌러도 새 와이어가 생성되지 않습니다.
와이어 객체는 1개만 유지하고 `active` 플래그로 존재 여부를 관리합니다.

**발사 순간 감지**
`useKeyInput`의 Set 방식으로는 "눌린 순간"을 구분할 수 없습니다.
`prevSpaceRef`로 이전 프레임 상태를 저장하여 `false → true` 전환 시점에만 발사합니다.

**Phase 6 확장 대비**
와이어의 `active` 상태와 좌표는 Phase 6(충돌 감지)에서 그대로 참조합니다.
`Wire` 인터페이스를 변경 없이 재사용할 수 있도록 설계합니다.
