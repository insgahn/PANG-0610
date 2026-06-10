# Phase 1 설계 — 메인화면

## 목표 요약

`npm run dev` 실행 시 게임 타이틀과 버튼 3개가 있는 메인화면이 뜨고,
마우스 클릭과 키보드 방향키 모두로 메뉴를 조작할 수 있는 상태를 만든다.

---

## 파일 구조

Phase 1에서 새로 생성할 파일은 아래와 같습니다.

```
src/
├── App.tsx                        ← 기존 파일 수정 (MainScreen 렌더링)
├── index.css                      ← 전역 reset 스타일
├── components/
│   └── MainScreen/
│       ├── MainScreen.tsx         ← 메인화면 최상위 컴포넌트
│       └── MainScreen.module.css  ← 메인화면 전용 스타일
└── components/
    └── ui/
        ├── MenuButton.tsx         ← 재사용 가능한 메뉴 버튼
        └── MenuButton.module.css
```

> `components/ui/` 는 Phase 2 이후에도 공통으로 쓸 버튼·UI 요소를 모아두는 폴더입니다.

---

## 컴포넌트 설계

### `App.tsx`

현재 `Hello World`를 지우고 `<MainScreen />`을 렌더링합니다.
Phase 2에서 화면 전환 상태(`'main' | 'game' | 'result'`)를 여기서 관리할 예정이므로,
지금은 단순히 `<MainScreen />`만 반환합니다.

```
App
 └── MainScreen
      ├── 타이틀 영역
      ├── MenuButton (게임 시작)  ← index 0
      ├── MenuButton (미션 선택)  ← index 1
      └── MenuButton (게임 종료)  ← index 2
```

---

### `MainScreen.tsx`

메인화면 전체 레이아웃과 키보드 내비게이션을 담당합니다.

**담당 역할**
- 타이틀 텍스트 렌더링
- 버튼 3개 배치
- 각 버튼의 클릭 핸들러 정의
- 키보드 내비게이션 (포커스 이동, 실행, 모달 닫기)

**버튼별 실행 동작**

| 버튼 | 동작 |
|------|------|
| 게임 시작 | 모달: "아직 준비 중입니다" + 닫기 버튼 |
| 미션 선택 | 모달: "아직 준비 중입니다" + 닫기 버튼 |
| 게임 종료 | 모달: "게임을 종료할까요?" + 취소/종료 버튼 |

**내부 상태**

```typescript
type ModalType = 'start' | 'mission' | 'exit' | null

const [modal, setModal] = useState<ModalType>(null)
const [focusedIndex, setFocusedIndex] = useState<number>(0)        // 메인 메뉴 포커스
const [modalFocusedIndex, setModalFocusedIndex] = useState<number>(0) // 모달 내 포커스
```

**키보드 이벤트 처리 흐름**

```
keydown 이벤트 발생
│
├─ modal === null (메인 메뉴 상태)
│   ├─ ArrowDown  → focusedIndex = (focusedIndex + 1) % 3
│   ├─ ArrowUp    → focusedIndex = (focusedIndex + 2) % 3
│   └─ Enter      → 현재 focusedIndex의 메뉴 실행
│
└─ modal !== null (모달 열린 상태)
    ├─ ArrowDown / ArrowUp → modalFocusedIndex 토글 (버튼 2개 간 이동)
    ├─ Enter      → 현재 modalFocusedIndex의 버튼 실행
    └─ Escape     → 모달 닫기, focusedIndex는 모달을 연 메뉴로 유지
```

**Props**: 없음 (Phase 2에서 `onStart`, `onMissionSelect` 콜백을 받도록 확장 예정)

---

### `MenuButton.tsx`

**Props**

```typescript
interface MenuButtonProps {
  label: string
  onClick: () => void
  variant?: 'primary' | 'danger'  // 기본값: 'primary'
  focused?: boolean                // 키보드 포커스 상태
}
```

**focused 상태 시각 표현**
- hover와 동일한 Liquid Glass shimmer + 테두리 밝아짐 적용
- 버튼 좌측에 `▶` 인디케이터 표시

---

## 화면 레이아웃

**메인화면 (게임 시작에 포커스된 상태)**
```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│             P  A  N  G              │
│                                     │
│                                     │
│      ▶  ┌───────────────┐           │
│         │   게임  시작   │  ← focused │
│         └───────────────┘           │
│                                     │
│         ┌───────────────┐           │
│         │   미션  선택   │           │
│         └───────────────┘           │
│                                     │
│         ┌───────────────┐           │
│         │   게임  종료   │           │
│         └───────────────┘           │
│                                     │
└─────────────────────────────────────┘
```

**모달 팝업 (게임 시작 / 미션 선택)**
```
┌────────────────────────┐
│                        │
│    아직 준비 중입니다   │
│                        │
│    ▶  [ 확인 ]         │  ← focused
│                        │
└────────────────────────┘
```

**확인 팝업 (게임 종료)**
```
┌────────────────────────┐
│                        │
│   게임을 종료할까요?    │
│                        │
│  ▶ [ 취소 ]  [ 종료 ]  │  ← 취소에 기본 포커스
│                        │
└────────────────────────┘
```

---

## 스타일 방향

- **CSS Modules** 사용 (`*.module.css`) — 외부 UI 라이브러리 설치 없음
- **Apple Liquid Glass** 스타일 (`docs/FEATURES/main.md` 디자인 방향 참고)
  - 배경: 보라·파랑·핑크·청록 컬러 메시 그라디언트
  - 버튼·모달: `backdrop-filter: blur() saturate() brightness()` + 상단 하이라이트 테두리
  - hover / focused 공유 효과: shimmer sweep + 테두리 밝아짐 + `translateY(-2px)`
- 전체 레이아웃: flexbox 세로 중앙 정렬, 뷰포트 전체 높이

---

## 구현 시 고려사항

**`window.close()` 제한**
브라우저 보안 정책상 `window.close()`는 스크립트로 열린 탭에서만 동작합니다.
`npm run dev`로 직접 연 탭에서는 닫히지 않을 수 있으므로, 팝업에 "탭을 직접 닫아주세요" 안내 문구를 추가합니다.

**포커스와 hover 충돌 방지**
키보드 포커스(`focused` prop)와 마우스 hover는 독립적으로 동작합니다.
마우스를 올리면 hover 효과, 키보드 이동 시에는 focused 효과가 표시되며 서로 겹쳐도 자연스럽게 보여야 합니다.

**모달 열릴 때 포커스 초기화**
모달이 열리면 `modalFocusedIndex`를 0으로 초기화합니다.
단, 종료 확인 모달은 실수 방지를 위해 "취소"(index 0)를 기본 포커스로 설정합니다.

**Phase 2 확장 대비**
`MainScreen`의 버튼 핸들러는 현재 모달을 여는 동작이지만, Phase 2에서 `App.tsx`가 화면 상태를 관리하게 되면 `onStart` / `onMissionSelect` props로 교체됩니다.

---

## 검토 완료 사항

| 항목 | 결정 |
|------|------|
| 버튼 구성 | 게임 시작 / 미션 선택 / 게임 종료 3개 |
| "준비 중" 처리 | 모달 팝업으로 처리 |
| 스타일 방향 | Apple Liquid Glass |
| 스타일 도구 | CSS Modules (외부 라이브러리 없음) |
| 키보드 내비게이션 | ↑↓ 이동 + Enter 실행 + ESC 닫기 |
