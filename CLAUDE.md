# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 기술 스택

- **React 19** + **TypeScript 5.7** + **Vite 6**
- 빌드 도구: Vite (`@vitejs/plugin-react` — Babel 기반 Fast Refresh)
- TypeScript 설정: `strict` 모드, `noUnusedLocals`, `noUnusedParameters` 활성화
- 모듈 시스템: ESNext (type: "module")

## 주요 명령어

```bash
npm run dev       # 개발 서버 실행 (http://localhost:5173)
npm run build     # 타입 체크 후 프로덕션 빌드 (tsc -b && vite build)
npm run preview   # 빌드 결과물 미리보기
npm run lint      # ESLint 실행
```

## 테스트 방법

현재 테스트 프레임워크가 설정되어 있지 않습니다.
테스트를 추가하려면 Vitest를 권장합니다:

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

`vite.config.ts`에 `test` 설정을 추가하고, `package.json`의 scripts에 `"test": "vitest"` 를 추가하면 됩니다.

## 코드 구조

엔트리포인트는 `index.html` → `src/main.tsx` → `src/App.tsx` 순으로 마운트됩니다.

- `src/main.tsx`: React 루트 생성 및 `<App />` 렌더링
- `src/App.tsx`: 최상위 컴포넌트
- `src/vite-env.d.ts`: Vite 클라이언트 타입 선언

TypeScript 설정은 앱 코드(`tsconfig.app.json`)와 Vite 설정 파일(`tsconfig.node.json`)이 분리되어 있으며, `tsconfig.json`이 두 설정을 참조합니다.

## 기획 문서

기능별 상세 기획은 `docs/FEATURES/` 디렉토리에 작성합니다.

| 파일 | 내용 |
|------|------|
| `docs/FEATURES/main.md` | 첫 메인화면 구성 — 레이아웃, 메뉴 버튼, 상태 관리 |
| `docs/FEATURES/game_rule.md` | 게임 룰 상세 — 공 분열 규칙, 점수 체계, 패배 조건, 아이템 |
| `docs/FEATURES/mission1.md` | 미션 1 — 입문 난이도, 스테이지 구성, 튜토리얼 가이드 |

## 개발 계획 문서

| 파일 | 내용 |
|------|------|
| `docs/PLAN.md` | Phase별 개발 목표 — 각 단계에서 달성할 기능 범위와 우선순위 정의 |

## 설계 문서

Phase별 구현 설계는 `docs/design/` 디렉토리에 작성합니다.
구현 시작 전 고객 검토를 거치며, 각 문서는 컴포넌트 구조·파일 구조·스타일 방향·검토 요청 사항을 포함합니다.

파일 네이밍: `docs/design/phase{N}.md`

| Phase | 파일 | 상태 |
|-------|------|------|
| 1 | `docs/design/phase1.md` | 구현 완료 — 고객 검토 중 |
| 2 | `docs/design/phase2.md` | 구현 완료 |
| 3 | `docs/design/phase3.md` | 구현 완료 |
| 4 | `docs/design/phase4.md` | 구현 완료 |
| 5 | `docs/design/phase5.md` | 구현 완료 |
| 6 | `docs/design/phase6.md` | 구현 완료 |
| 7 | `docs/design/phase7.md` | 구현 완료 |
| 8 | `docs/design/phase8.md` | 구현 완료 |
| 9 | `docs/design/phase9.md` | 구현 완료 |
| 10 | `docs/design/phase10.md` | 작성 완료 — 검토 대기 |
