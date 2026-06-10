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
