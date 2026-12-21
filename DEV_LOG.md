# 개발 작업 기록

## 2026-12-21 — PR 사전 검증 CI 연결

### 1. 작업 요약

- `main`에 PR 워크플로가 없어 사전 CI가 시작되지 않는 문제를 확인했습니다.
- 현재 기능 브랜치에 푸시해도 기존 테스트·빌드 워크플로가 실행되도록 최소 트리거를 추가했습니다.

### 2. 구조 및 데이터 흐름

```text
기능 브랜치 push 또는 main 대상 PR
└─ Pull Request CI
   ├─ npm ci
   ├─ npm test
   └─ npm run build
```

- 기존 `main` 대상 `pull_request` 트리거는 유지하며 `vibe/paid-learning-core-084aa1` 브랜치의 `push` 트리거를 추가했습니다.

### 3. 생성/수정된 파일 목록

- `.github/workflows/pr.yml` — 기능 브랜치 푸시에서도 테스트·빌드 CI를 실행하도록 수정
- `DEV_LOG.md` — CI 연결 배경과 동작 흐름 기록

### 4. 주의사항 및 향후 과제

- 이 변경이 `main`에 머지되면 이후 PR에서는 기본 브랜치의 워크플로를 사용해 `pull_request` CI가 실행됩니다.
- 브랜치 전용 `push` 트리거는 해당 브랜치가 유지되는 동안만 의미가 있습니다.

## 2026-12-21 — N5 종합 학습과 예문 453개 확장

### 1. 작업 요약

- 단어 453개 모두에 예문과 빈칸 문제를 연결했습니다. 기존 AI 보조 검토 88개는 `ai_reviewed`로 보존하고 신규 365개는 `ai_draft`로 구분했습니다.
- N5 문법·문형 20항목과 문제 40개, 읽기·듣기 지문 6개와 문제 12개를 추가했습니다.
- 어휘·문법·읽기·듣기 각 5문항인 20문항·15분 `N5 미니 모의시험`과 영역별 점수, 오답 분석, 오답 재풀이를 추가했습니다.
- N5 메뉴와 모바일 하단 메뉴 5단 구성을 연결하고 학습 진행을 기존 단어 SRS와 분리해 저장했습니다.
- 모의시험은 절대 종료 시각으로 시간을 계산하고 제출 잠금, 타이머 체인 정리, 언마운트 차단, 손상된 저장 데이터 필터링을 적용했습니다.
- 한자 숫자와 아라비아 숫자의 비교 및 일본어 고유 형용사·한국어 `모르다` 부정 표현의 QA 오탐을 수정했습니다.
- 원어민 검수는 이번 범위에서 제외했습니다. 새 콘텐츠는 모두 `AI 생성 초안`으로 표시하며 독립 엔진 검증이나 원어민 승인을 주장하지 않습니다.

### 2. 구조 및 데이터 흐름

```text
예문 배치 데이터
└─ example-drafts/index
   └─ word-meta: 기존 88개 ai_reviewed + 신규 365개 ai_draft
      └─ WordDetail / 예문 빈칸 문제 생성

App
├─ 기존 useProgress: 단어 SRS·설정·일일 학습
└─ useN5Progress
   ├─ n5-progress: 완료·오답·모의시험 기록의 순수 갱신
   └─ n5-storage: jp-vocab-n5-progress-v1 저장·복원·검증
      └─ N5HubView
         ├─ GrammarView: 문법 20항목·오답 필터
         ├─ ReadingView: 읽기·듣기 6지문·번역·음성·해설
         └─ MockExamView
            └─ useMockExam: 절대 종료 시각·답안·제출 잠금
               └─ scoreMockExam → 결과 저장 → 오답 분석·오답 재풀이
```

- N5 허브는 `grammar | reading | mock` 로컬 탭을 사용하며 기존 해시 라우트와 단어 학습 세션을 변경하지 않습니다.
- 모의시험 타이머는 답안이 바뀌어도 다시 시작하지 않습니다. `visibilitychange` 때 기존 타이머를 취소하고 하나만 다시 예약하며 화면을 벗어나면 콜백을 무효화합니다.
- 미응답은 오답으로 계산하고 결과 화면까지 답안을 보존합니다. 오답 재풀이는 결과의 `wrongQuestionIds`만 사용합니다.

### 3. 생성한 파일

- `src/data/example-drafts/batch-01.ts` — 신규 예문 61개
- `src/data/example-drafts/batch-02.ts` — 신규 예문 61개
- `src/data/example-drafts/batch-03.ts` — 신규 예문 61개
- `src/data/example-drafts/batch-04.ts` — 신규 예문 61개
- `src/data/example-drafts/batch-05.ts` — 신규 예문 61개
- `src/data/example-drafts/batch-06.ts` — 신규 예문 60개
- `src/data/example-drafts/index.ts` — 배치 병합과 단어 ID 중복 검사
- `src/data/n5/grammar-particles.ts` — 핵심 조사 10항목
- `src/data/n5/grammar-expressions.ts` — 핵심 표현 10항목
- `src/data/n5/grammar.ts` — 문법 20항목·문제 40개 병합
- `src/data/n5/reading-passages.ts` — 읽기 지문 3개
- `src/data/n5/listening-passages.ts` — 듣기 지문 3개
- `src/data/n5/reading.ts` — 읽기·듣기 지문 6개 병합
- `src/data/n5/mock-exam.ts` — 미니 모의시험 20문항 구성
- `src/types/n5.ts` — N5 콘텐츠·진행·결과 타입
- `src/hooks/useN5Progress.ts` — N5 상태와 저장소 연결
- `src/hooks/useMockExam.ts` — 응시·타이머·제출·재풀이 상태 관리
- `src/utils/n5-progress.ts` — N5 진행 상태의 순수 갱신 함수
- `src/utils/n5-storage.ts` — N5 전용 저장·복원·데이터 검증
- `src/utils/mock-exam.ts` — 채점·영역별 점수·절대 시각 계산
- `src/components/n5/N5HubView.tsx` — N5 학습 탭 허브
- `src/components/n5/N5QuestionCard.tsx` — 공통 선택형 문제와 해설
- `src/components/n5/PassageAudio.tsx` — 지문 음성 재생 컨트롤
- `src/components/n5/GrammarLessonCard.tsx` — 문법 설명·예문·미니 퀴즈
- `src/components/n5/GrammarView.tsx` — 문법 목록과 상태 필터
- `src/components/n5/ReadingPassageCard.tsx` — 지문·번역·문제·해설 카드
- `src/components/n5/ReadingView.tsx` — 읽기·듣기 목록과 모드 필터
- `src/components/n5/MockExamIntro.tsx` — 시험 안내와 최근 기록
- `src/components/n5/MockExamRunner.tsx` — 응시 문항과 타이머
- `src/components/n5/MockExamResultView.tsx` — 점수·오답 분석·재풀이 결과
- `src/components/n5/MockExamView.tsx` — 시험 안내·응시·결과 연결
- `scripts/content-qa/example-coverage.mjs` — 예문 범위와 빈칸 문제 검사
- `scripts/content-qa/numbers.mjs` — 아라비아 숫자와 일본 한자 숫자 비교
- `scripts/merge-example-reviews.mjs` — AI 검토 증거의 멱등 병합
- `scripts/content-batches/batch-01.json`~`batch-06.json` — 배치 생성 입력
- `scripts/content-batches/review-01.json`~`review-06.json` — 배치별 AI 보조 검토 증거
- `tests/n5-content.test.ts` — N5 데이터 범위와 문제 무결성 테스트
- `tests/n5-progress.test.ts` — 진행 갱신·채점·절대 시각 테스트
- `tests/n5-storage.test.ts` — N5 저장·복원·손상 데이터 테스트
- `tests/n5-components.test.ts` — N5 화면 SSR 테스트

### 4. 수정한 파일

- `src/types/index.ts` — 예문 검토 상태 타입 추가
- `src/data/word-meta.ts` — 기존 검토분과 신규 초안 병합
- `src/components/words/WordDetail.tsx` — 예문별 검토 상태 표시
- `src/App.tsx` — N5 허브·진행 훅·모바일 하단 여백 연결
- `src/components/layout/menu.ts` — N5 항목과 가나 전체 이름 추가
- `src/components/layout/BottomNav.tsx` — 5단 짧은 라벨·safe-area 적용
- `scripts/content-qa/rules.mjs` — 숫자·부정 표현 비교 규칙 보정
- `tests/content-qa.test.ts` — 453개 증거와 숫자·부정 회귀 테스트
- `tests/menu.test.ts` — N5·짧은 라벨·safe-area 테스트
- `tests/word-meta.test.ts` — 예문 453개와 검토 상태별 개수 테스트
- `package.json` — `qa:examples` 명령 추가
- `reports/ai-translations.csv` — AI 번역·역번역 증거 453행으로 확장
- `reports/example-coverage.json` — 최신 예문 범위 검사 결과 생성
- `reports/content-review.csv` — 최신 910행 검수 목록 생성
- `reports/content-review.json` — 최신 세부 검수 결과 생성
- `reports/content-review-summary.json` — 최신 상태·규칙별 요약 생성
- `reports/translation-input.csv` — 최신 번역 입력 목록 생성
- `README.md` — N5 기능·453개 예문·검증 결과·AI 초안 정책 기록
- `reports/README.md` — 리포트 의미와 최신 건수·증거 한계를 한국어로 정리
- `reports/RESOLVED.md` — 과거 기록을 보존하고 최신 결과 추가
- `DEV_LOG.md` — 본 작업의 구조와 검증 이력 기록

### 5. 검증 결과

- `npm test` — **91/91 통과**
- `npm run build` — TypeScript·Vite·PWA 프로덕션 빌드 성공
- `npm run qa:examples` — 단어·예문·빈칸 문제 각 453개, 기존 검토 88개·신규 초안 365개, `valid: true`
- `npm run qa:content:ai` — 910행, 예문 `machine_checked` 445건·`review_needed` 8건, 읽기 `dictionary_checked` 448건·`review_needed` 5건, **충돌 0건**
- AI 보조 비교 — `aligned` 422건·`corrected` 25건·`review_needed` 6건
- `npm run qa:integrity` — `valid: true`, 오류 0건
- 독립 정적 검토에서 발견한 답안 변경 시 타이머 연장, 중복 제출, 타이머 체인 복제, 손상 데이터 크래시 위험을 수정하고 테스트와 빌드를 다시 실행했습니다.
- 실제 브라우저 조작 테스트는 하지 않았으며 순수 함수 테스트·SSR·프로덕션 빌드·독립 정적 검토로 검증했습니다.

### 6. 주의사항 및 향후 과제

- AI 비교에서 검토가 필요한 예문 6개(`w-genki`, `w-keitai`, `w-obasan`, `w-tsumaranai`, `w-ni`, `w-ane`)와 역번역 유사도 경고 2건, 읽기 검토 5건은 숨기지 않고 리포트에 유지합니다.
- 새 문법·지문·모의시험은 단어 예문 453개의 AI 번역 증거에 포함되지 않으며 구조 테스트와 화면 테스트로 검증했습니다. 원어민 검수가 여전히 필요합니다.
- `N5 미니 모의시험`은 공식 JLPT 전체 길이 시험이나 실제 시험 난이도 보장이 아닙니다.
- 과거 `c7aef3b` 리포트와 소스 스냅샷은 변경하지 않았습니다.
- 기존 의존성 설치 때 보고된 중간 심각도 취약점 4건에는 자동 업데이트를 적용하지 않았습니다.

## 2026-12-21 — 내비게이션 가나 메뉴 이름 변경

### 1. 작업 요약

- 왼쪽 메뉴의 `あ 가나`를 `가 히라가나·가타카나`로 변경했습니다.
- 모바일 하단 메뉴에도 같은 이름을 적용하고 긴 이름이 가운데 정렬로 줄바꿈되도록 했습니다.
- 화면 이동에 사용하는 `kana` 라우팅 값은 그대로 유지했습니다.

### 2. 구조 및 데이터 흐름

```text
MENU_ITEMS → Sidebar / BottomNav / TopBar
```

- 메뉴 이름과 아이콘을 한 곳에서 관리하므로 두 내비게이션에 같은 변경이 적용됩니다.

### 3. 생성·수정한 파일

- `src/components/layout/menu.ts` — 메뉴 이름과 아이콘 변경
- `src/components/layout/BottomNav.tsx` — 긴 메뉴 이름의 가운데 정렬과 줄바꿈 스타일 추가
- `tests/menu.test.ts` — 두 내비게이션의 이름·아이콘·라우팅 검증 추가
- `DEV_LOG.md` — 메뉴 변경 내역 기록

### 4. 검증 결과

- `npm test` — **78/78 통과**
- `npm run build` — TypeScript와 Vite·PWA 프로덕션 빌드 성공
- SSR 테스트로 사이드바와 하단 메뉴에 새 이름과 아이콘이 표시되는 것을 확인했습니다.

### 5. 주의사항

- 하단 메뉴의 긴 이름은 좁은 화면에서 두 줄 이상으로 표시될 수 있어 실기기 확인이 필요합니다.

## 2026-12-21 — 가나 윤곽 글자 중앙 정렬

### 1. 작업 요약

- 미리 보기와 필기 캔버스에서 윤곽 가나가 위쪽에 치우쳐 보이던 문제를 수정했습니다.
- SVG 글자의 세로 위치를 `58`에서 `50`으로 바꾸고 `dominantBaseline="central"`을 적용해 가로·세로 중앙에 오도록 했습니다.
- 사용자가 선택한 범위에 따라 오른쪽 버튼 레이아웃은 변경하지 않았습니다.

### 2. 구조 및 데이터 흐름

```text
KanaPractice 미리 보기 ─┐
WordWritingPanel ───────┼→ StrokeOverlay → 중앙 정렬된 SVG 윤곽 글자
KanaPractice 필기 캔버스 ┘   ↑
WritingCanvas ────────────┘
```

- 공통 `StrokeOverlay`를 수정해 세 화면에 같은 정렬 기준이 적용됩니다.
- 검증된 획순 SVG 경로가 있는 글자는 기존 경로 렌더링을 그대로 사용합니다.

### 3. 생성·수정한 파일

- `src/components/kana/StrokeOverlay.tsx` — 윤곽 글자의 중앙 좌표와 세로 기준선 수정
- `tests/stroke-overlay.test.ts` — 중앙 정렬 속성과 획순 경로 보존 검증 추가
- `DEV_LOG.md` — 위치 수정 내역 기록

### 4. 검증 결과

- `npm test` — **77/77 통과**
- `npm run build` — TypeScript와 Vite·PWA 프로덕션 빌드 성공
- SSR 테스트로 `x="50"`, `y="50"`, 가운데 정렬 속성과 기존 획순 경로 렌더링을 확인했습니다.

### 5. 주의사항

- 실제 브라우저에서의 시각적 위치는 폰트 측정값에 따라 달라질 수 있어 실기기 확인이 필요합니다.

## 2026-12-21 — 음성 재생을 스피커 버튼으로 통일

### 1. 작업 요약

- 문제 피드백과 단어 카드에서 Space 키로 발음을 재생하던 기능을 제거했습니다.
- 정답 피드백에 보통 속도와 느린 속도 스피커 버튼을 추가했습니다.
- 듣기 문제의 자동 재생도 제거해 모든 수동 음성 재생을 스피커 버튼 클릭으로 통일했습니다.
- Space 키는 일반 문제의 정답 보기에만 사용하고, 숫자 키의 SRS 평가 기능은 유지했습니다.

### 2. 구조 및 데이터 흐름

```text
스피커 버튼 클릭 → WordAudioButtons → utils/tts → 브라우저 일본어 음성
```

- `PracticeSession`은 더 이상 직접 음성을 재생하지 않고 문제 전환 시 재생 중인 소리만 정리합니다.
- `AnswerFeedback`과 듣기 문제의 `QuestionCard`는 공통 `WordAudioButtons`를 사용합니다.
- `usePracticeKeyboard`의 Space 콜백은 선택 사항이 되어 음성이 없는 화면에서는 Space를 처리하지 않습니다.

### 3. 수정한 파일

- `src/components/practice/PracticeSession.tsx` — Space 음성·자동 재생 제거와 정답 보기 조건 정리
- `src/components/practice/QuestionCard.tsx` — 듣기 문제의 스피커 버튼 안내로 문구 변경
- `src/components/practice/AnswerFeedback.tsx` — 공통 발음 버튼 추가와 안내 문구 변경
- `src/components/practice/WordStudySession.tsx` — Space 음성 제거와 스피커 버튼 안내 추가
- `src/hooks/usePracticeKeyboard.ts` — Space 콜백을 선택 사항으로 변경
- `tests/beginner-components.test.ts` — 스피커 버튼 노출과 음성 Space 안내 제거 검증 추가

### 4. 검증 결과

- `npm test` — **76/76 통과**
- `npm run build` — TypeScript와 Vite·PWA 프로덕션 빌드 성공
- SSR 테스트로 단어 카드·듣기 문제·정답 피드백의 스피커 버튼과 안내 문구를 확인했습니다.
- 소스 전체에서 음성 재생 관련 Space 안내와 직접 호출이 남아 있지 않음을 확인했습니다.

### 5. 주의사항

- 실제 소리 출력은 브라우저와 기기의 일본어 음성 지원에 따라 달라질 수 있어 실기기 확인이 필요합니다.

## 2026-12-21 — 앱 구조 개선과 학습 정책 정비

### 1. 작업 요약

- 기존 `App + useProgress` 구조는 유지하면서 화면, 훅, 순수 도메인 함수의 책임을 분리했습니다.
- 복습 단어가 없어도 새 단어가 있으면 오늘의 학습을 시작할 수 있도록 버튼 조건을 수정했습니다.
- 암기 토글과 일일 기록, 리뷰와 레슨 완료의 중복 갱신을 제거했습니다.
- 학습 세션 생성과 시작 요청의 이중 추적을 없애고 `useLearningSession`으로 소유자를 통일했습니다.
- 문제 풀이, 단어 카드, 필기, 단어장의 대형 파일을 작은 훅과 컴포넌트로 분할했습니다.
- 실제 정오답과 SRS 평가를 분리했습니다. 정답 수·오답노트·레슨 완료는 실제 답안을 사용하고, 평가는 복습 일정 계산에 사용합니다.
- 대시보드 레슨 버튼은 새·진행 레슨을 오늘의 학습으로, 완료 레슨을 단어 카드 복습으로 바로 시작하도록 연결했습니다.
- 같은 가나의 다른 위치를 선택할 때와 가나를 바꿀 때 필기 상태와 획순 안내가 초기화되도록 수정했습니다.
- 미사용 구 퀴즈·퀘스트 파일과 타입을 정리하고 `QuestList.tsx`를 `TodayStudy.tsx`로 이름을 바꿨습니다.

### 2. 구조 및 데이터 흐름

```text
App
├─ useHashRoute: 주소 해시와 화면 상태 동기화
├─ useStudyWords: 랜덤 단어 미리 보기 복원·저장
├─ useProgress
│  ├─ utils/activity: 일일 활동·연속 학습일 계산
│  ├─ utils/progress: 진행 상태의 순수 갱신 함수
│  └─ utils/storage: localStorage 저장·복원·마이그레이션
└─ useLearningSession
   └─ utils/practice-session: 모드별 단어·문제 선택
      └─ QuizView
         ├─ PracticeSession + usePracticeSession
         └─ WordStudySession + WordWritingPanel
```

- `App`은 훅과 화면을 조립합니다. 학습 화면을 벗어나면 진행 중 세션을 종료해 기존 화면 이동 동작을 보존합니다.
- `useLearningSession`은 세션 시작·종료·재시작을 담당합니다. 레슨을 선택할 때는 해당 레슨과 새로 계산한 일일 계획을 명시적으로 전달해 이전 레슨의 클로저를 다시 사용하지 않습니다.
- `useProgress`는 React 상태와 저장소 연결만 담당하고, 실제 변경 규칙은 `utils/progress.ts`의 순수 함수가 처리합니다.
- 문제 풀이의 정답 확인 결과는 `correct`로 전달됩니다. `reviewWordProgress`와 `gradeReview`는 이 값을 정답·오답 통계와 레슨 완료에 사용하고, `rating`은 간격·난이도 계산에 사용합니다.
- 단어 카드 모드에는 별도의 객관식 답안이 없으므로 기존처럼 SRS 평가 값을 자기 평가 기준으로 사용합니다.
- `useWritingPractice`와 `WritingCanvas`가 단어 쓰기와 가나 쓰기의 입력·채점·캔버스를 공유합니다.
- 기존 저장 데이터 호환을 위해 XP와 과거 퀘스트 완료 ID 필드는 유지했습니다.

### 3. 생성한 파일

- `src/hooks/useHashRoute.ts` — 주소 해시와 화면 상태 동기화
- `src/hooks/useStudyWords.ts` — 랜덤 단어 미리 보기 상태와 저장
- `src/hooks/useLearningSession.ts` — 학습 세션 시작·종료·재시작 소유
- `src/hooks/usePracticeSession.ts` — 문제 큐·답안·오답 재출제·완료 상태 관리
- `src/hooks/useWritingPractice.ts` — 공통 필기 입력과 채점 상태 관리
- `src/utils/activity.ts` — 일일 활동과 연속 학습일 계산
- `src/utils/daily-plan.ts` — 학습 시작 버튼 상태와 레슨별 시작 모드 계산
- `src/utils/practice-session.ts` — 모드별 학습 세션 생성
- `src/components/quiz/PracticeModeMenu.tsx` — 학습 모드 설명과 선택 메뉴
- `src/components/practice/AnswerFeedback.tsx` — 정답 해설과 SRS 평가 입력
- `src/components/practice/QuestionCard.tsx` — 문제 지문과 답안 입력
- `src/components/practice/SessionResult.tsx` — 세션 완료 결과와 정답률
- `src/components/practice/WordStudyCard.tsx` — 단어 정보와 예문 카드
- `src/components/practice/WordWritingPanel.tsx` — 단어별 글자 선택·필기·채점 패널
- `src/components/kana/WritingCanvas.tsx` — 공통 획순 안내와 필기 캔버스
- `src/components/words/WordFilters.tsx` — 단어 검색과 필터 컨트롤
- `src/components/words/WordViewControls.tsx` — 보기 방식과 페이지 이동 컨트롤
- `tests/daily-plan.test.ts` — 시작 버튼과 레슨 시작 모드 회귀 테스트
- `tests/practice-session.test.ts` — 모드별 세션 생성 회귀 테스트
- `DEV_LOG.md` — 작업 내역과 유지보수 참고사항 기록

### 4. 수정한 파일

- `src/App.tsx` — 훅 조립, 레슨 직접 시작, 화면 이탈 시 세션 정리
- `src/components/dashboard/DashboardView.tsx` — 변경된 학습 기록 컴포넌트 연결
- `src/components/dashboard/TodayPlan.tsx` — 새 단어를 포함한 시작 버튼 조건 적용
- `src/components/kana/KanaPractice.tsx` — 공통 필기 훅·캔버스 적용과 안내 초기화 수정
- `src/components/practice/PracticeSession.tsx` — 상태 훅과 UI 컴포넌트 연결
- `src/components/practice/WordStudySession.tsx` — 단어 카드와 쓰기 패널 분리
- `src/components/quiz/QuizView.tsx` — 외부 세션 상태 연결과 실제 정오답 전달
- `src/components/words/WordBookView.tsx` — 필터·보기 컨트롤 분리
- `src/hooks/useProgress.ts` — 저장소 연결만 남기고 도메인 규칙 분리
- `src/hooks/useWords.ts` — 필터 setter를 안정적인 콜백으로 변경
- `src/types/index.ts` — 미사용 퀴즈·퀘스트 타입 제거
- `src/utils/progress.ts` — 순수 진행 상태 갱신 함수와 정오답 분리 적용
- `src/utils/srs.ts` — 실제 정오답과 SRS 평가 인자 분리
- `src/utils/storage.ts` — 일일 활동 기본값의 공통 모듈 연결
- `tests/progress.test.ts` — 암기 원자성과 정오답·레슨 완료 회귀 테스트 추가

### 5. 삭제하거나 이름을 바꾼 파일

- `src/hooks/useQuiz.ts` — 현재 학습 흐름에서 사용하지 않는 구 퀴즈 훅 삭제
- `src/components/quiz/QuizPlay.tsx` — 현재 학습 흐름에서 사용하지 않는 구 퀴즈 화면 삭제
- `src/data/quests.ts` — 대체된 일일 퀘스트 데이터 삭제
- `src/components/dashboard/QuestList.tsx` → `src/components/dashboard/TodayStudy.tsx` — 실제 역할에 맞게 이름 변경

### 6. 검증 결과

- 수정 전 기준선: `npm test` 63/63 통과, `npm run build` 성공
- 최종: `npm test` **76/76 통과**
- 최종: `npm run build` — TypeScript와 Vite·PWA 프로덕션 빌드 성공
- 최종: `npm run qa:integrity` — `valid: true`, 오류 0건
- 독립 정적 검토와 자체 점검으로 세션 이탈, 정오답 기록, 레슨 시작, 필기 초기화 문제를 추가 확인하고 수정했습니다.
- 화면·훅·유틸 파일은 200줄 이하로 정리했습니다. 생성 단어 데이터인 `src/data/index.ts`와 콘텐츠 메타데이터인 `src/data/word-meta.ts`만 데이터 특성상 더 깁니다.
- 실제 브라우저 조작 테스트는 하지 않았으며, 순수 함수 테스트·SSR 컴포넌트 테스트·프로덕션 빌드로 검증했습니다.

### 7. 주의사항 및 향후 과제

- SRS 평가 전에 학습 화면을 이탈하면 현재 답안의 진행 기록이 저장되지 않는 기존 정책은 유지했습니다. 이탈 시 대기 답안을 정확히 한 번 커밋하는 방식은 별도 설계가 필요합니다.
- 세션 재시작은 기존처럼 같은 문제·단어를 재사용합니다. 최신 진도를 반영해 문제를 다시 생성할지는 제품 정책으로 결정해야 합니다.
- `npm ci` 실행 시 기존 의존성에서 중간 심각도 취약점 4건이 보고됐습니다. 이번 작업 범위에서는 자동 업데이트를 적용하지 않았습니다.
- `node_modules`와 `dist`는 설치·빌드 산출물이며 소스 변경 목록에서 제외했습니다.
