# CLAUDE.md — AI 에이전트용 개발 규칙

## 디자인 시스템
- 색상/폰트/모서리/그림자는 `src/globals.css`의 `@theme` 토큰만 사용
- 컴포넌트는 `src/components/ui/` 공통 컴포넌트 우선 사용

## 컨벤션
- 파일명: kebab-case (컴포넌트는 PascalCase.tsx)
- 타입은 `src/types/index.ts`에 중앙 정의
- 상태 관리는 커스텀 훅 (`src/hooks/`)
