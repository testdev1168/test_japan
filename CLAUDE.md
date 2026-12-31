# CLAUDE.md — AI 에이전트용 개발 규칙

## 디자인 시스템
- 색상/폰트/모서리/그림자는 `src/globals.css`의 `@theme` 토큰만 사용
- 컴포넌트는 `src/components/ui/` 공통 컴포넌트 우선 사용
- 화면 시안은 `docs/design/`에 커밋된 이미지를 기준으로 삼고, 대화에만 있는 이미지에 의존하지 않음

## 컨벤션
- 파일명: kebab-case (컴포넌트는 PascalCase.tsx)
- 타입은 `src/types/index.ts`에 중앙 정의
- 상태 관리는 커스텀 훅 (`src/hooks/`)

## 세션 재개
이전 세션 컨텍스트는 저장소에서 복구합니다. 코드를 만지기 전에 아래를 먼저 확인합니다.
- `git status`, `git log --oneline -5`, `git branch -vv`
- `gh pr list --state open` — 진행 중인 작업과 브랜치
- `DEV_LOG.md` 최신 항목 — 마지막 작업 요약과 `다음 할 일`
- `docs/design/` — 작업 기준 시안

## 작업 기록
- 진행 중 작업은 작업 단위마다 커밋하고, 완료 전이라도 draft PR을 열어 원격에 남김
- 작업을 마치면 `DEV_LOG.md`에 `작업 요약 / 수정 파일 / 검증 결과 / 다음 할 일`을 기록
- PR 본문에는 판단이 필요했던 결정과 검증 방법을 함께 적음
