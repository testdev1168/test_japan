# 개발 작업 기록

## 작성 형식

- 최신 작업을 위에 둡니다(최신순).
- 각 항목은 `1. 작업 요약` / `2. 수정 파일` / `3. 검증 결과` / `4. 다음 할 일` 네 절로 적습니다.
- `4. 다음 할 일`에는 하지 못한 일, 제품 판단이 필요한 일, 다음 세션이 먼저 볼 일을 적고 없으면 `없음`으로 남깁니다.
- 화면 작업이면 기준 시안 파일(`docs/design/`)과 실제 화면을 어떻게 비교했는지 적습니다.

## 2026-12-31 — 단어장 화면 시안 반영

### 1. 작업 요약

- 단어장 상단을 시안 구조로 다시 잡았습니다. `단어장` 제목 + `N단어` 카운트를 왼쪽에, `한글 발음` 스위치를 오른쪽에 두고, 검색창과 `필터` 버튼을 한 줄로 배치했습니다.
- 보기 전환은 트랙형 세그먼트 컨트롤(`리스트`·`카드`)로 바꾸고, 페이지 이동은 테두리 없는 화살표 + `1 / 23` 표기로 정리했습니다. 시안에 없던 `기초 규칙` 버튼은 단어장에서 제거했습니다(가나 화면·홈 퀵 메뉴에서 계속 열 수 있습니다).
- 리스트 행에 단어 이모지를 담은 베이지 타일을 넣고, 일본어는 크게·뜻과 발음은 회색 계층으로 맞췄습니다. 별·스피커는 테두리 없는 아이콘 버튼으로, 숙지 체크는 얇은 원형 버튼으로 시안과 같게 다듬었습니다.
- 숙지한 단어 행의 초록 배경을 없애 모든 행을 흰 카드(`bg-surface`)로 통일하고, 카테고리 칩은 `Badge`의 새 `sand` 톤(베이지)으로 바꿨습니다. 숙지 상태는 초록 체크와 `숙지` 칩으로만 표시합니다.
- `KoreanReadingToggle`은 알약 테두리와 `ON/OFF` 텍스트를 걷어내고 라벨 + 스위치만 남겼습니다. 단어장에서는 라벨을 `한글 발음`으로 줄여 씁니다.

### 2. 수정 파일

- `src/components/words/WordBookView.tsx` — 제목·카운트·토글 헤더, 검색 + `필터` 버튼, 기초 규칙 시트 제거
- `src/components/words/WordViewControls.tsx` — 트랙형 세그먼트, 화살표 페이지 이동, `기초 규칙` 버튼 제거
- `src/components/words/WordListItem.tsx` — 이모지 타일, 타이포 계층, 아이콘 버튼 정리
- `src/components/words/WordCard.tsx` — 이모지 타일과 카테고리·숙지 칩 분리
- `src/components/words/WordDetail.tsx` — 카테고리 칩 `sand` 톤
- `src/components/ui/Badge.tsx` — `sand` 톤 추가
- `src/components/ui/KoreanReadingToggle.tsx` — 라벨 + 스위치 형태로 단순화

### 3. 검증 결과

- `npm test` — **151/151 테스트 통과**
- `npm run build` — TypeScript·Vite·PWA 빌드 성공
- 빌드 결과물을 Chromium(Playwright)으로 띄워 390px·1280px에서 리스트/카드 보기, 숙지 표시, 필터 시트를 촬영해 확인했고, 390px에서 행 텍스트가 잘리지 않는지(`scrollWidth` 비교)까지 확인했습니다.
- 기준 시안: `docs/design/wordbook-list-mockup.jpg`

### 4. 다음 할 일

- 다른 화면(홈·학습·연습·상세) 시안은 아직 저장소에 없습니다. 시안을 받으면 `docs/design/`에 커밋한 뒤 같은 방식으로 반영합니다.
- 카드 보기는 시안에 없어 이모지 타일만 맞췄습니다. 카드 보기 전용 시안이 나오면 다시 정리해야 합니다.
- `KoreanReadingToggle` 라벨은 단어장만 `한글 발음`이고 다른 화면은 `한글 발음 표시`입니다. 문구를 하나로 통일할지 결정이 필요합니다.

## 2026-12-31 — 정보 구조(IA)·UX 리팩터링

### 1. 작업 요약

- 하단 내비게이션을 6개에서 4개(`홈`·`학습`·`연습`·`단어장`)로 통합하고, `Lucide` 선형 벡터 아이콘 세트로 통일했습니다. 활성 탭은 Filled 아이콘 + 연한 크림슨 필 배경 + 진한 라벨로 구분합니다.
- 상단 바를 `AppHeader` 하나로 합쳤습니다. 좌측 국기 배지(도형) + 레벨 배지, 우측 `N일 연속` 배지 + 설정 아이콘 1개이며, 홈 본문의 중복 타이틀과 '오늘의 목표' 카드 내부 설정 아이콘은 제거했습니다.
- 학습 탭을 `가나`·`문법`·`읽기·듣기`·`한자` 세그먼트 탭으로, 연습 탭을 `SRS·퀴즈`·`드릴`·`회화`·`모의시험` 세그먼트 탭으로 재편했습니다. 기존 학습 탭의 `단어 카드·쓰기`, `단어 퀴즈`는 연습 탭으로 옮겼고, N5 문법·읽기·모의시험은 두 탭으로 나눠 배치했습니다.
- 홈은 오늘의 목표를 원형 링 + 한 줄 텍스트 카드로 축소하고, 복습 대기와 오늘의 추천 학습을 SRS hero 카드로 통합했습니다. 2열 퀵 메뉴([가나표 · 기초 규칙], [오답 노트 · N개 대기])를 추가했습니다.
- 가나 표에서 비어 있던 '기타' 열을 제거하고 5개 단을 균등 배치했습니다. 표 밖 글자(ん)는 표 아래 '그 밖' 줄로 옮겼습니다.
- 문법 화면의 `AI 생성 초안 · 자동 검수` 배지를 메인에서 제거하고 정보(i) 버튼 → 바텀시트로 옮겼습니다. 필터 칩은 `flex-nowrap` 가로 스크롤 한 줄로 고정했습니다.
- 단어장은 검색창 + 필터 버튼(적용 개수 배지) + 한글 발음 토글만 상단에 두고, 카테고리 12개·학습 상태 6개 칩을 `BottomSheet` 안으로 옮겼습니다. 표기가 같은 단어(예: ラーメン)는 가나 표기를 한 번만 표시합니다.
- 서브 탭 `SegmentTabs`, 필터 칩 `ChipRow`, 바텀시트 `BottomSheet`를 공통 컴포넌트로 만들고 모든 화면이 같은 스타일을 쓰도록 통일했습니다. 버튼·탭 최소 높이를 44px 이상으로 맞췄습니다.
- 색 토큰을 배경 `#FAF6F1`, 네이비 `#2C3A60`, 크림슨 `#A23B38`, 연한 크림슨 필 `#F7E6E2`로 정리하고, 화면 크롬에 남아 있던 이모지 아이콘을 선형 아이콘으로 교체했습니다.
- 해시 라우팅을 `#/learn/{kana|grammar|reading|kanji}`, `#/practice/{srs|drills|conversation|mock}`으로 재편하고 `#/kana`·`#/n5/*`·`#/drills` 등 기존 주소를 새 경로로 자동 연결했습니다.

### 2. 수정 파일

- `src/components/layout/menu.ts`, `BottomNav.tsx`, `Sidebar.tsx`, `AppHeader.tsx`(신규), `TopBar.tsx`(삭제)
- `src/components/ui/SegmentTabs.tsx`, `ChipRow.tsx`, `BottomSheet.tsx`(신규), `Button.tsx`, `JapaneseAudioButtons.tsx`, `KoreanReadingToggle.tsx`
- `src/components/learn/LearnHubView.tsx`(신규), `src/components/n5/N5HubView.tsx`(삭제), `GrammarView.tsx`, `ReadingView.tsx`
- `src/components/practice-hub/PracticeHubView.tsx`, `src/components/dashboard/DashboardView.tsx`·`TodayPlan.tsx`·`TodayStudy.tsx`
- `src/components/kana/KanaChart.tsx`·`KanaPractice.tsx`, `src/components/words/*`, `src/components/practice/*`, `src/components/quiz/*`
- `src/utils/hash-route.ts`, `src/hooks/useHashRoute.ts`, `src/App.tsx`, `src/globals.css`
- `tests/menu.test.ts`, `tests/hash-routing.test.ts`(구 n5-routing), `tests/lazy-loading.test.ts`, `tests/components-smoke.test.ts`, `tests/n5-components.test.ts`, `tests/n5-review-component.test.ts`
- `package.json`·`package-lock.json` — `lucide-react` 추가
- `README.md`, `DEV_LOG.md`

### 3. 검증 결과

- `npm test` — **151/151 테스트 통과**
- `npm run build` — TypeScript·Vite·PWA 빌드 성공. 메인 JS **336.80KB**(gzip 99.73KB), `PracticeHubView` **44.62KB**(gzip 13.86KB)·`LearnHubView` **29.12KB**(gzip 8.46KB)
- `npm run qa:integrity` — `valid: true`, 오류 0건
- Vite SSR — 홈(중복 타이틀 없음), 학습 탭(가나 표 5개 단), 연습 탭(SRS·드릴·모의시험), 회화·한자 목록이 필수 텍스트를 렌더링하는지 확인

### 4. 주의사항

- 기존 해시 주소는 자동 연결되지만 `#/n5` 계열의 서브 탭 의미는 새 구조로 매핑됩니다(`#/n5/review` → 연습 탭 SRS·퀴즈). 외부에 공유된 링크는 새 주소로 바꾸는 편이 좋습니다.
- 아이콘 세트로 `lucide-react` 의존성을 추가했습니다. 필요한 아이콘만 번들에 포함되며 메인 JS는 이전 327.47KB에서 336.80KB로 늘었습니다.
- 레벨 배지는 설정의 학습 수준을 그대로 반영합니다(입문·기초·N5). 디자인 시안의 `N5 ▾`는 N5 수준 사용자의 상태입니다.
- 44px 최소 높이를 적용하면서 일부 화면의 세로 길이가 늘었습니다. 버튼이 많은 설정·모의시험 안내 화면은 한 화면에 덜 들어옵니다.
- 색 토큰을 새 팔레트로 교체했으므로 기존 스크린샷과 색감이 다릅니다.

## 2026-12-31 — 연습 드릴·회화·한자 확장

### 1. 작업 요약

- 기존 앱에 없던 초급 연습 영역을 `연습` 화면 하나로 묶고, 드릴·회화·한자 세 탭을 추가했습니다.
- 드릴 6종을 새로 만들었습니다. 숫자·시·분(22문항), 조수사(51문항), 지시어 こそあど(16문항), 형용사 활용(48문항), 가나 변환(16문항), 받아쓰기(12문항)로 총 165문항입니다. 보기 배치는 결정적이라 같은 문제가 항상 같은 순서로 나옵니다.
- 시·분·조수사는 불규칙 읽기(4時=よじ, 9時=くじ, 1分=いっぷん, 1人=ひとり, 20歳=はたち)를 문제로 만들고, 접고 펼 수 있는 참고 표를 함께 두었습니다.
- 지시어는 こ·そ·あ·ど × 명사 수식·사물·장소·방향 4×4 표와 문장 채우기 문제로 구성했습니다.
- 형용사 활용은 い·な형용사 활용 규칙을 함수로 두고 `いい → よくない` 같은 불규칙을 예외로 처리했습니다.
- 받아쓰기는 음성 → 히라가나·로마자·표기 입력을 모두 정답으로 인정하고, 공백·대소문자·가운뎃점을 정규화해 채점합니다.
- 회화 6개를 추가했습니다(인사·자기소개·가게·식당·길 묻기·가족 소개). 문장별 TTS, 한국어 해석 토글, 내용 확인 문제를 제공합니다.
- 기초 한자 20자를 음독·훈독·획수·예시 단어와 함께 추가하고, 읽기 문제 39문항과 빈 캔버스 따라 쓰기·채점을 연결했습니다. 획순 안내 데이터는 없어 화면에 그 사실을 표시합니다.
- 조사 다의 용법을 문법 문제로 보강했습니다. `が`(주어/역접), `から`(시작/이유) 각 2문항을 추가해 문법 문제가 40 → 44문항이 되었습니다.
- 하단 메뉴 열 수를 `grid-cols-5` 고정에서 메뉴 개수 기반 계산으로 바꿔, 항목이 늘어도 레이아웃이 깨지지 않게 했습니다.

### 2. 수정 파일

- `src/types/drill.ts`, `src/utils/drill.ts`, `src/hooks/useDrill.ts` — 드릴 타입·보기 배치·채점·세션 상태 (신규)
- `src/data/drills/{numbers,counters,demonstratives,conjugations,kana,dictation,index}.ts` — 드릴 6종 데이터 (신규)
- `src/data/conversations.ts`, `src/data/kanji.ts` — 회화 6개·한자 20자 (신규)
- `src/components/practice-hub/PracticeHubView.tsx`, `src/components/drills/*`, `src/components/conversations/ConversationView.tsx`, `src/components/kanji/KanjiView.tsx` — 연습 화면 (신규)
- `src/components/layout/menu.ts`, `src/components/layout/BottomNav.tsx`, `src/App.tsx` — `practice` 뷰와 동적 하단 메뉴
- `src/data/n5/grammar-particles.ts` — 조사 다의 용법 4문항 추가
- `tests/drills.test.ts`, `tests/practice-content.test.ts` (신규), `tests/n5-content.test.ts`, `tests/menu.test.ts`, `tests/components-smoke.test.ts`
- `README.md`, `DEV_LOG.md`

### 3. 검증 결과

- `npm test` — **151/151 테스트 통과** (기존 136 + 단계별 코스 5 + 드릴·연습 10)
- `npm run build` — TypeScript·Vite·PWA 빌드 성공, 메인 JS **327.47KB**(gzip 95.95KB), `PracticeHubView` 청크 **33.41KB**(gzip 10.27KB)
- `npm run qa:integrity` — `valid: true`, 오류 0건
- Vite SSR — 연습 허브(드릴 목록), 회화 목록, 한자 목록이 각각 필수 텍스트를 렌더링하는지 확인

### 4. 주의사항

- 드릴·회화·한자 진행도는 저장하지 않습니다. 세션을 닫으면 점수가 사라지며, 기존 `jp-vocab-progress-v3`·`jp-vocab-n5-progress-v1` 저장 구조는 건드리지 않았습니다.
- 한자 쓰기 채점은 가나 필기 채점기를 그대로 사용합니다. 글자 모양 비교라 획순·필순 정확도는 평가하지 않으며, 획순 안내 데이터는 아직 없습니다.
- 받아쓰기는 브라우저 일본어 TTS에 의존합니다. 음성이 없으면 기존 공통 TTS 실패 안내가 표시됩니다.
- 회화·한자·드릴 예문과 해설은 앱 어휘로 새로 작성했고, 원어민 검수는 거치지 않았습니다.

## 2026-12-31 — 주제별 10단계 학습 순서(단계별 코스) 추가

### 1. 작업 요약

- 주제별 10단계로 기초 단어를 밟는 `단계별 코스` 학습 목표를 추가했습니다. 01단계 인사와 첫 만남부터 10단계 부사와 남은 표현까지, 453개 단어가 단계마다 정확히 한 번씩 배치됩니다.
- 단계 정의(`src/data/learning-stages.ts`)는 단어 id 목록이 아니라 카테고리·품사 조건만 담습니다. `getStageCurriculum`이 `ALL_WORDS`를 조건으로 걸러 단계를 채우므로, 단어를 추가하면 해당 단계에 자동으로 들어갑니다.
- 어느 단계 조건에도 맞지 않는 단어는 카테고리별 `<카테고리> 보충` 단위로 이어 붙여 학습에서 빠지지 않게 했습니다.
- 기존 4개 목표(jlpt·travel·daily·foundation)의 커리큘럼 결과는 레슨 id와 제목까지 동일하게 유지했습니다. 레슨 생성 로직만 `buildLessonGroup`으로 공통화했습니다.
- `LearningGoal`에 `stages`를 추가하고 저장 데이터 검증의 허용 목표 목록에도 함께 넣었습니다.

### 2. 수정 파일

- `src/data/learning-stages.ts` — 10단계 주제·학습 포인트·카테고리/품사 조건 (신규)
- `src/data/curriculum.ts` — `단계별 코스` 목표, `buildLessonGroup`, `matchesStage`, `getStageCurriculum`
- `src/types/index.ts`, `src/utils/progress-validation.ts` — `stages` 목표 추가
- `tests/learning-stages.test.ts` — 10단계 순서·규칙 계산·단어 1회 배치 회귀 테스트 (신규)
- `tests/components-smoke.test.ts` — 단계별 코스 대시보드 SSR 렌더링 확인
- `README.md`, `DEV_LOG.md`

### 3. 검증 결과

- `npm test` — **141/141 테스트 통과** (기존 136 + 신규 5)
- `npm run build` — TypeScript·Vite·PWA 빌드 성공, 메인 JS **327.04KB**(gzip 95.84KB, 이전 324.22KB)
- `npm run qa:integrity` — `valid: true`, 오류 0건
- 단계 데이터 점검 — 미배치 단어 0건, 단계 간 중복 배치 0건, 규칙 계산 단어 수와 실제 배치 수 일치

### 4. 주의사항

- 10단계 주제와 순서는 앱이 자체적으로 정한 것입니다. 단계별 단어는 카테고리·품사 조건으로 계산되므로, 단계 순서나 조건을 바꾸면 배치가 즉시 달라집니다.
- 단계 구성에 대한 원어민·전문가 검수는 하지 않았습니다. 조정은 `src/data/learning-stages.ts` 한 파일에서 합니다.
- 단계 정의는 조건만 담아 메인 번들 증가가 약 2.8KB로 작습니다. 더 줄이려면 목표 전환 시점의 지연 로딩으로 분리할 수 있습니다.

## 2026-12-22 — 오류 복구·백업 검증 보강

### 1. 작업 요약

- 전역 `ErrorBoundary`의 홈 복구가 해시만 바꾸고 오류 화면에 머무는 문제를 수정했습니다. 기본 복구는 현재 경로와 쿼리를 유지한 채 오류 주소를 `#/dashboard`로 교체하고 새로고침하며, 지역 `onHome`이 있는 가나·퀴즈 화면은 기존 SPA 이동을 유지합니다.
- 백업의 `exportedAt`과 모의시험 `completedAt`을 실제 날짜로 검사하고, 점수와 영역 점수를 음이 아닌 정수로 제한했습니다. 총점·정답 범위, 영역 합계, 오답 수, 최근 모의시험 20개 제한도 검증합니다.
- 기존 저장 데이터는 같은 검증기로 걸러내고, 잘못된 백업은 두 저장소 중 어느 것도 변경하지 않습니다.
- `tests/persisted-state.test.ts`의 소스 문자열 검사를 실제 훅 실행으로 교체해 연속 갱신, 저장 실패, 복원 및 단어·N5 저장소 연동을 검증합니다.

### 2. 수정 파일

- `src/components/ui/ErrorBoundary.tsx`, `tests/error-boundary.test.ts`
- `src/utils/storage-utils.ts`, `src/utils/backup.ts`, `src/utils/n5-progress-validation.ts`
- `tests/backup.test.ts`, `tests/n5-storage.test.ts`, `tests/persisted-state.test.ts`
- `README.md`, `DEV_LOG.md`

### 3. 검증 결과

- `npm test` — **136/136 테스트 통과**
- `npm run build` — TypeScript, Vite, PWA 빌드 성공. 메인 JS **324.22KB**, gzip **94.89KB**
- `git diff --check` — 통과

### 4. 주의사항

- 전역 오류의 홈 복구는 오류 경계를 확실히 벗어나기 위해 새로고침을 사용합니다.
- 실제 브라우저 E2E는 추가하지 않았으며 Node 순수 함수 테스트, Vite SSR 훅 실행과 프로덕션 빌드로 검증했습니다.

## 2026-12-21 — Phase 3 핵심 기능 확장(학습 유지율·데이터 안전성)

### 1. 작업 요약

- 단어·N5 저장소의 읽기 보정과 쓰기 검증을 공통화하고 설정 화면에 두 진도를 함께 담는 버전된 JSON 백업·복원을 추가했습니다. 잘못된 파일은 쓰기 전에 거부하며 기존 데이터와 React 상태를 보존합니다.
- 단어 상세의 관련 단어 칩을 버튼으로 바꿔 모달을 유지한 채 다른 단어 상세로 전환하고 스크롤을 초기화했습니다.
- `#/n5/grammar`·`#/n5/reading`·`#/n5/mock`·`#/n5/review` 서브 라우트와 브라우저 히스토리 복원을 연결하고, 문법 오답과 최신 모의시험 오답을 한 세션에서 다시 푸는 통합 복습을 추가했습니다.
- 기존 `TodayStudy`를 유지하면서 `dailyActivity` 기반 최근 7일 막대 차트와 주간 합계를 대시보드에 추가했습니다.
- 항목별 검증은 테스트 116개 → 117개 → 123개 → 최종 131개로 늘렸고 각 단계의 `npm test`와 `npm run build`를 통과했습니다. 최종 콘텐츠 QA와 `git diff --check`도 통과했습니다.
- 메인 JS 번들은 Phase 2 코드 분할 전 **423.51KB**, 분할 직후 **312.86KB**, Phase 3 최종 **323.85KB(323,854바이트)**입니다.

### 2. 구조 및 데이터 흐름

```text
설정 화면
└─ ProgressBackup
   ├─ 내보내기: 현재 UserProgress + N5Progress → version 1 JSON 파일
   └─ 가져오기: 전체 런타임 검증 → 두 localStorage 키 쓰기
      ├─ 실패: 이전 raw 값 복구 시도 · React 상태 미변경
      └─ 성공: usePersistedState.replace(next, false)로 두 상태 교체
```

```text
#/n5 또는 #/n5/{grammar|reading|mock|review}
└─ parseHashRoute → App의 view + n5Tab
   └─ N5HubView
      ├─ 기존 문법·읽기·모의시험 화면
      └─ 통합 오답: grammarWrongQuestionIds + completedAt이 최신인 mockExamResult.wrongQuestionIds
         └─ 유효한 문제 Map 조회 → 세션 스냅샷 → 선택·채점·해설
```

- 기존 저장 키 `jp-vocab-progress-v3`, `jp-vocab-progress-v2`, `jp-vocab-n5-progress-v1`은 유지합니다. 온전한 객체 v3을 우선하고 손상되었거나 객체가 아닌 v3에서는 유효한 v2로 폴백합니다. 임시 퀴즈 미리보기 키는 백업에 포함하지 않습니다.
- 통합 복습 중 문법 정답이 저장되어도 진행 중인 문제 목록은 세션 스냅샷으로 유지합니다. 저장 실패는 성공한 정답과 구분해 경고하며 모의시험 복습은 과거 점수·오답 기록을 변경하지 않습니다.
- 주간 학습량은 `reviews + kanaPractice + memorized`로 계산해 `quizCount`의 이중 합산을 피하고, 오늘을 포함한 최근 7일을 현지 날짜 키로 생성합니다.

### 3. 생성/수정된 파일 목록

**저장소와 백업**

- `src/utils/storage-utils.ts` — JSON 읽기 상태·쓰기 실패와 기본 런타임 타입 검사를 공통화한 신규 모듈
- `src/utils/progress-validation.ts` — 단어 진도의 과거 데이터 보정과 엄격한 검증을 담당하는 신규 모듈
- `src/utils/n5-progress-validation.ts` — N5 진도와 모의시험 결과의 보정·검증을 담당하는 신규 모듈
- `src/utils/backup.ts` — 버전된 백업 생성·파싱·검증·복구 시도 흐름을 담당하는 신규 모듈
- `src/utils/storage.ts` — 기존 키와 v2 마이그레이션을 유지하면서 공통 검증기를 연결한 수정 모듈
- `src/utils/n5-storage.ts` — 기존 N5 키와 20개 기록 제한을 유지하면서 공통 검증기를 연결한 수정 모듈
- `src/hooks/usePersistedState.ts` — 저장 실패 시 상태를 바꾸지 않고 검증된 복원만 반영하는 replace를 추가한 수정 훅
- `src/hooks/useProgress.ts` — 단어 진도 교체 함수를 노출하도록 수정한 훅
- `src/hooks/useN5Progress.ts` — N5 진도 교체 함수를 노출하도록 수정한 훅
- `src/hooks/useProgressBackup.ts` — 백업 파일과 두 React 상태를 연결하는 신규 훅
- `src/components/onboarding/ProgressBackup.tsx` — JSON 파일 선택·다운로드·결과 안내를 제공하는 신규 컴포넌트
- `src/components/onboarding/Onboarding.tsx` — 설정 모드 백업 영역과 복원된 설정의 draft 동기화를 추가한 수정 컴포넌트
- `src/types/index.ts` — 백업·주간 집계 공용 타입을 중앙에 추가한 수정 모듈

**단어 탐색과 N5 복습·라우팅**

- `src/components/words/WordDetail.tsx` — 관련 단어 버튼과 단어 변경 시 스크롤·키보드 포커스 초기화를 추가한 수정 컴포넌트
- `src/components/words/WordBookView.tsx` — 선택 단어 교체 함수를 상세 모달에 연결한 수정 컴포넌트
- `src/utils/hash-route.ts` — 최상위 해시와 N5 서브 경로를 해석하는 신규 순수 함수 모듈
- `src/hooks/useHashRoute.ts` — 해시 변경 시 뷰와 N5 탭을 함께 복원하도록 수정한 훅
- `src/utils/n5-review.ts` — 문법·완료 시각상 최신 모의시험 오답 ID를 Map으로 실제 문제에 연결하는 신규 모듈
- `src/utils/n5-progress.ts` — 문법 답안 갱신의 저장 성공 여부를 복습 훅에 전달하도록 수정한 모듈
- `src/hooks/useN5WrongReview.ts` — 복습 스냅샷·답안·점수·단계를 관리하는 신규 훅
- `src/components/n5/N5WrongReviewView.tsx` — 통합 오답 안내·시작·결과 화면을 제공하는 신규 컴포넌트
- `src/components/n5/N5ReviewRunner.tsx` — 문제·지문·음성·채점 피드백을 렌더링하는 신규 컴포넌트
- `src/components/n5/n5-section-labels.ts` — N5 영역의 한국어 표시 이름을 공유하는 신규 모듈
- `src/components/n5/N5HubView.tsx` — 라우트 제어 탭과 통합 오답 진입점을 추가한 수정 컴포넌트
- `src/components/n5/MockExamRunner.tsx` — 기존 모의시험도 공통 영역 이름을 사용하도록 수정한 컴포넌트
- `src/types/n5.ts` — N5 탭과 통합 복습 문제의 판별 가능한 공용 타입을 추가한 수정 모듈
- `src/App.tsx` — N5 서브 라우트와 설정 백업을 기존 화면에 연결한 수정 최상위 컴포넌트

**주간 통계와 테스트·문서**

- `src/utils/weekly-activity.ts` — 최근 7일 학습량과 주간 합계를 계산하는 신규 순수 함수 모듈
- `src/components/dashboard/WeeklyActivityChart.tsx` — 접근성 라벨이 있는 주간 막대 카드를 제공하는 신규 컴포넌트
- `src/components/dashboard/DashboardView.tsx` — 기존 오늘 기록을 유지하고 주간 카드를 배치한 수정 컴포넌트
- `tests/backup.test.ts` — 백업 왕복·잘못된 파일·롤백·런타임 쓰기 검증을 추가한 신규 테스트
- `tests/backup-component.test.ts` — 설정 백업 컨트롤의 SSR 렌더링과 복원 설정 동기화를 추가한 신규 테스트
- `tests/storage.test.ts` — 손상된 v3의 v2 폴백과 온전한 v3 우선순위를 보강한 수정 테스트
- `tests/n5-components.test.ts` — 문법 저장 성공 반환값에 맞춘 기존 N5 화면 테스트의 mock 수정
- `tests/related-words.test.ts` — 관련 단어 버튼과 모달 전환 연결을 추가한 신규 테스트
- `tests/n5-routing.test.ts` — N5 직접 주소·기존 주소·히스토리 연결을 추가한 신규 테스트
- `tests/n5-review.test.ts` — 최신 모의시험 선택·네 영역 매핑·잘못된 ID 필터링을 추가한 신규 테스트
- `tests/n5-review-component.test.ts` — 통합 오답 진입·듣기·해설 화면을 추가한 신규 테스트
- `tests/weekly-activity.test.ts` — 날짜 경계·이중 계산 방지·주간 카드 접근성을 추가한 신규 테스트
- `README.md` — 새 사용법·저장 형식·번들 크기·검증 범위를 갱신한 문서
- `DEV_LOG.md` — Phase 3 설계와 파일별 변경 이력을 추가한 본 문서

### 4. 주의사항 및 향후 과제

- 서로 다른 두 `localStorage` 키는 데이터베이스 트랜잭션처럼 프로세스 강제 종료까지 원자성을 보장하지 못합니다. 잘못된 파일은 쓰기 전에 거부하고, 이전 값 읽기 실패는 쓰기 자체를 중단하며, 쓰기 예외 시 복구를 시도합니다. 롤백까지 실패하면 안전하다고 단정하지 않고 복구 확인 경고를 표시합니다.
- 모의시험 오답의 해결 상태까지 영속하려면 기존 점수 기록을 왜곡하지 않는 별도 복습 상태와 스토리지 마이그레이션이 필요합니다.
- 실제 브라우저 조작 및 강제 예외·네트워크 제한 테스트는 하지 않았으며 순수 함수 테스트·Vite SSR·프로덕션 빌드로 검증했습니다.
- 콘텐츠는 기존 `AI 생성 초안` 상태를 유지하며 원어민 검수를 추가하지 않았습니다. 기존 검토 필요 ID와 리포트도 숨기지 않았습니다.
- 생성된 `tsconfig.app.tsbuildinfo`와 QA 리포트의 시각 변경은 소스 변경에 포함하지 않습니다.

## 2026-12-21 — Phase 2 안정성·번들 최적화·구조 정리

### 1. 작업 요약

- 앱 전역과 `KanaView`·`QuizView`에 `ErrorBoundary`를 추가하고 홈 이동·새로고침 복구 UI를 제공했습니다.
- `KanaView`, `N5HubView`, `WordBookView`, `QuizView`를 `React.lazy`와 `Suspense`로 분리했습니다.
- `getWordById`를 Map 기반 O(1) 조회로 바꾸고 단어장의 암기·즐겨찾기 확인을 메모이제이션된 Set으로 변경했습니다.
- Sidebar 활성 메뉴에 `aria-current="page"`를 추가했습니다.
- `usePersistedState`로 단어·N5 영속 상태 갱신 로직을 공통화하고 `ProgressContext`로 퀴즈 상태·액션을 묶어 `QuizView`의 props를 제거했습니다.

### 2. 구조 및 데이터 흐름

```text
main.tsx
└─ ErrorBoundary: 앱 전역 예외 복구
   └─ App
      ├─ React.lazy + Suspense: Kana·N5·WordBook·Quiz 청크
      ├─ ErrorBoundary: 가나·퀴즈 화면별 예외 복구
      └─ ProgressProvider
         ├─ state: progress·dailyPlan·activeLesson·studyWords·session·notice
         └─ actions: 세션·복습·설정 액션 9개
            └─ QuizView: useProgressContext

useProgress / useN5Progress
└─ usePersistedState
   ├─ load: 기존 저장 함수와 저장 키 유지
   └─ update: 최신 ref 계산 → save → setState → next 반환
```

- 지연 로딩은 기존 명명된 export를 `default`로 매핑해 화면 내부 import와 테스트 인터페이스를 유지했습니다.
- `LearningSession`과 Context 값 타입은 `src/types/index.ts`로 중앙화하고 기존 유틸에서도 타입을 다시 내보내 호환성을 유지합니다.
- 홈 복구는 오류 상태를 즉시 리셋하지 않고 화면 이동에 위임해 같은 예외가 연속 렌더링되는 것을 막습니다.

### 3. 생성한 파일

- `src/components/ui/ErrorBoundary.tsx` — 공통 오류 경계 클래스 컴포넌트
- `src/components/ui/ErrorFallback.tsx` — 홈·새로고침 복구 안내 UI
- `src/components/ui/PageLoader.tsx` — 지연 로딩 공통 안내 UI
- `src/context/ProgressContext.tsx` — 퀴즈 Provider와 Context 소비 훅
- `src/hooks/usePersistedState.ts` — 저장소 연동 상태의 공통 갱신 훅
- `tests/error-boundary.test.ts` — 오류 상태·홈 복구·복구 UI 테스트
- `tests/lazy-loading.test.ts` — 지연 로딩 선언과 로딩 UI 테스트
- `tests/performance.test.ts` — Map·Set 조회 최적화 테스트
- `tests/persisted-state.test.ts` — 영속 훅 공통화 테스트
- `tests/progress-context.test.ts` — Context 제공·소비와 QuizView prop 제거 테스트

### 4. 수정한 파일

- `src/main.tsx` — 앱 전역 ErrorBoundary 적용
- `src/App.tsx` — 네 화면 lazy 로딩, 화면별 경계, Quiz Provider 연결
- `src/components/quiz/QuizView.tsx` — 15개 props를 Context 상태·액션으로 대체
- `src/components/words/WordBookView.tsx` — 암기·즐겨찾기 Set 조회 적용
- `src/components/layout/Sidebar.tsx` — 활성 메뉴 `aria-current` 추가
- `src/data/index.ts` — Map 기반 `getWordById` 적용
- `src/hooks/useProgress.ts` — 공통 영속 상태 훅 사용
- `src/hooks/useN5Progress.ts` — 공통 영속 상태 훅 사용
- `src/hooks/useLearningSession.ts` — 중앙 `LearningSession` 타입 사용
- `src/types/index.ts` — 세션·퀴즈 상태·액션·Context 타입 추가
- `src/utils/practice-session.ts` — 중앙 세션 타입 사용과 호환 re-export
- `tests/menu.test.ts` — Sidebar 활성 메뉴 접근성 검증
- `README.md` — Phase 2 구조·번들·111개 테스트 결과 기록
- `DEV_LOG.md` — 본 작업의 구조·파일·검증 이력 기록

### 5. 검증 결과

- 작업 전 기준선: **101/101 테스트**, 메인 JS **423.51KB**
- 오류 경계 단계: **103/103 테스트**와 빌드 통과
- 지연 로딩 단계: **105/105 테스트**, 메인 JS **312.39KB**와 화면별 청크 확인
- 조회 최적화 단계: **107/107 테스트**와 빌드 통과
- 영속 훅 공통화 단계: **108/108 테스트**와 빌드 통과
- Context 연결 단계: **110/110 테스트**와 빌드 통과
- 홈 복구 보정 포함 최종: **111/111 테스트**, 메인 JS **312.86KB**
- `npm run qa:examples`: `valid: true`, 오류 0건
- `npm run qa:content:ai`: 910행, **충돌 0건**
- `npm run qa:integrity`: `valid: true`, 오류 0건
- `git diff --check`: 통과
- 실제 브라우저에서 예외를 강제 발생시킨 조작 테스트는 하지 않았으며 상태 전환·복구 UI·Context 렌더링은 SSR과 순수 함수 테스트로 검증했습니다.

### 6. 주의사항 및 향후 과제

- ErrorBoundary는 브라우저 렌더링 예외를 처리하며 SSR 자체의 예외를 대신 처리하지 않습니다.
- `QuizView`는 반드시 `ProgressProvider` 안에서 렌더링해야 하며 Provider가 없으면 명확한 오류를 발생합니다.
- 기존 `jp-vocab-progress-v3`와 `jp-vocab-n5-progress-v1` 저장 키 및 데이터 형식은 변경하지 않았습니다.
- PWA precache는 화면 청크 포함 19개 항목으로 증가했으며 최초 진입 메인 번들은 감소했습니다.
- 생성된 `tsconfig.app.tsbuildinfo`와 QA timestamp 변경은 소스 변경에 포함하지 않습니다.

## 2026-12-21 — 완전 입문자 학습 UX 개선

### 1. 작업 요약

- 가나 필기 기록이 없는 `beginner`에게 대시보드 첫 가나 학습 카드를 노출하고 `#/kana`로 연결했습니다.
- 문법 예문 40개에 가나 읽기와 보통·느린 TTS 버튼을 추가했습니다. 한국어 뜻은 항상 표시하고 기존 설정은 «가나 읽기 표시»로 연결했습니다.
- TTS 미지원, 일본어 음성 부재, 재생 오류를 공통 토스트로 안내하도록 통일했습니다.
- 기본 가나 차트·필기 아래에 확장 발음 규칙 카드, 예시 음성, 10문항 읽기 퀴즈를 배치했습니다.
- 공통 음성 버튼과 규칙 카드를 분리하고 새 퀴즈 상태를 커스텀 훅으로 관리했습니다. 모바일 버튼 높이와 카드 배치는 터치 사용성을 고려해 보강했습니다.

### 2. 구조 및 데이터 흐름

```text
온보딩 설정
└─ progress.settings.level + dailyActivity.kanaPractice
   └─ shouldShowBeginnerKanaCard
      └─ BeginnerKanaCard → navigate('kana')

KanaView
├─ KanaChart + KanaPractice: 기존 기본 46자 학습 유지
└─ KanaExpansion
   ├─ PronunciationRuleCard + JapaneseAudioButtons: 규칙·예시·음성
   └─ PronunciationQuiz
      └─ usePronunciationQuiz → createPronunciationQuiz

N5HubView
└─ GrammarView → GrammarLessonCard → GrammarExampleList
   └─ PassageAudio → JapaneseAudioButtons

speakJapanese 실패 또는 재생 오류
└─ SPEECH_ERROR_EVENT
   └─ useSpeechErrorNotice → SpeechErrorToast
```

- 발음 퀴즈는 규칙 이름이 아니라 중복되지 않는 발음을 묻습니다. 따라서 `がっこう`처럼 여러 규칙이 함께 있는 예시도 안전하게 출제합니다.
- 발음 규칙과 퀴즈 타입은 `src/types/index.ts`에서 중앙 관리하며 기존 데이터 모듈에서도 타입을 다시 내보내 호환성을 유지합니다.

### 3. 생성한 파일

- `src/components/dashboard/BeginnerKanaCard.tsx` — 입문자 첫 가나 학습 안내 카드
- `src/components/kana/KanaExpansion.tsx` — 확장 규칙과 읽기 퀴즈 학습 섹션
- `src/components/kana/PronunciationRuleCard.tsx` — 재사용 발음 규칙 카드
- `src/components/kana/PronunciationQuiz.tsx` — 발음 읽기 객관식 퀴즈 화면
- `src/components/n5/GrammarExampleList.tsx` — 문법 예문의 가나 읽기·뜻·음성 목록
- `src/components/ui/JapaneseAudioButtons.tsx` — 공통 일본어 TTS 버튼
- `src/components/ui/SpeechErrorToast.tsx` — 공통 음성 실패 알림
- `src/hooks/usePronunciationQuiz.ts` — 발음 퀴즈 문제·답안·점수 상태 관리
- `src/hooks/useSpeechErrorNotice.ts` — TTS 실패 이벤트의 알림 상태 관리
- `src/utils/beginner.ts` — 입문자 카드 노출 조건 계산
- `src/utils/pronunciation-quiz.ts` — 결정적 발음 퀴즈 생성 함수
- `tests/beginner-flow.test.ts` — 입문자 카드 노출 조건 테스트
- `tests/pronunciation-quiz.test.ts` — 퀴즈 생성과 가나 확장 화면 테스트
- `tests/speech-feedback.test.ts` — 문법 예문 읽기·음성과 실패 토스트 테스트
- `tests/tts.test.ts` — TTS 지원 여부·음성 부재·재생 오류 테스트

### 4. 수정한 파일

- `src/App.tsx` — 가나 이동, N5 읽기 설정, 공통 음성 알림 연결
- `src/components/dashboard/DashboardView.tsx` — 입문자 카드 노출 연결
- `src/components/kana/KanaView.tsx` — 기본 학습 다음 확장 학습 연결
- `src/components/kana/PronunciationCheatSheet.tsx` — 공통 규칙 카드 재사용
- `src/components/n5/GrammarLessonCard.tsx` — 예문 목록 컴포넌트 연결
- `src/components/n5/GrammarView.tsx` — 가나 읽기 토글과 설정 전달
- `src/components/n5/N5HubView.tsx` — 전역 읽기 설정 전달
- `src/components/n5/PassageAudio.tsx` — 공통 음성 버튼으로 위임
- `src/components/ui/KoreanReadingToggle.tsx` — 상황별 토글 라벨 지원
- `src/components/words/WordAudioButtons.tsx` — TTS와 오디오 파일 실패 안내 분리
- `src/data/n5/grammar-particles.ts` — 조사 예문 20개에 가나 읽기 추가
- `src/data/n5/grammar-expressions.ts` — 표현 예문 20개에 가나 읽기 추가
- `src/data/pronunciation-rules.ts` — 중앙 타입 사용으로 변경
- `src/types/index.ts` — 예문 읽기·발음 규칙·퀴즈 타입 추가
- `src/utils/tts.ts` — 실패 이벤트, 일본어 음성 확인, 재생 오류 처리 추가
- `tests/components-smoke.test.ts` — 입문자 카드와 필수 prop 검증
- `tests/n5-components.test.ts` — 가나 읽기 설정 prop과 라벨 검증
- `tests/n5-content.test.ts` — 문법 예문 40개의 읽기 필수 검증
- `tests/speech-feedback.test.ts` — 가나 읽기와 한국어 뜻의 분리 검증
- `README.md` — 새 학습 동선과 101개 테스트 결과 기록
- `DEV_LOG.md` — 본 작업의 구조·파일·검증 이력 기록

### 5. 검증 결과

- 작업 전 기준선: **91/91 테스트**와 빌드 통과
- 입문자 카드 단계: **94/94 테스트**와 빌드 통과
- 문법 음성·읽기·TTS 알림 단계: **99/99 테스트**와 빌드 통과
- 가나 확장 학습 단계: **101/101 테스트**와 빌드 통과
- 최종 `npm test`: **101/101 통과**
- 최종 `npm run build`: TypeScript·Vite·PWA 빌드 성공
- `npm run qa:examples`: `valid: true`, 오류 0건
- `npm run qa:content:ai`: 910행, **충돌 0건**
- `npm run qa:integrity`: `valid: true`, 오류 0건
- 실제 브라우저 조작 테스트는 하지 않았으며 순수 함수 테스트·Vite SSR·프로덕션 빌드로 검증했습니다.

### 6. 주의사항 및 향후 과제

- TTS 품질과 사용 가능한 음성은 기기·브라우저에 따라 다릅니다. 음성 목록이 아직 비어 있으면 브라우저 기본 처리에 맡기고, 로드된 음성에 일본어가 없으면 실패 알림을 표시합니다.
- 문법 예문의 가나 읽기 40개는 기존 `AI 생성 초안` 정책에 포함되며 원어민 검수가 아닙니다.
- 발음 퀴즈는 로마자 읽기를 확인하는 입문자용 미니 퀴즈이며 정식 발음 평가가 아닙니다.
- 생성된 `tsconfig.app.tsbuildinfo`와 QA timestamp 변경은 소스 변경에 포함하지 않습니다.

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
