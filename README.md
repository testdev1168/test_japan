# JP Vocab — 일본어 N5 단어 학습 웹앱

초보자를 위한 일본어 N5 단어 학습 반응형 웹 서비스. PC/모바일 브라우저에 최적화된 설치형 PWA입니다.

## 주요 기능

- **맞춤 온보딩** — 학습 목표, 현재 수준, 하루 학습 시간에 따라 커리큘럼과 새 단어 비율을 설정
- **SRS 복습 엔진** — 단어별 정답·오답·난이도·복습 간격·다음 복습일을 저장하고 하루 큐에 반영
- **목표별 커리큘럼** — JLPT N5, 여행, 일상 회화, 기초 다지기 목표별 10단어 레슨과 순차 해금
- **오늘의 학습** — 복습 기한이 된 단어와 새 레슨 단어를 섞고, 당일 완료량을 다음 큐에서 차감
- **다양한 연습** — 단어→뜻, 뜻→일본어, 듣기, 가나·로마자 입력, 예문 빈칸, 오답노트, 주간 테스트
- **오답 재출제** — 틀린 문제를 같은 세션에서 한 번 더 풀고 오답노트로 다시 복습
- **확장 단어 콘텐츠** — 가나 읽기, 품사, 관련 단어, 복습 정보, 보통·느린 음성 컨트롤, AI 예문 초안 88개
- **히라가나·가타카나** — 46자 표, 발음, 윤곽·획 수 가이드, 필기 모양·위치·획 수 채점
- **모바일 필기 안정성** — 캔버스 `touch-action: none`과 고정 SRS 바의 `env(safe-area-inset-bottom)` 대응
- **입문자 읽기 설정** — 한글 발음 표시를 켜고 끌 수 있으며 가나·후리가나와 퀴즈 정답 보호는 유지
- **기초 발음 치트시트** — 장음·촉음·발음·탁음/반탁음·요음의 핵심 규칙과 대표 예시를 모달로 제공
- **활용 힌트** — 데이터가 있는 동사·형용사 예문에 사전형·ます형·과거형·부정형 변화를 한 줄로 안내
- **학습 기록** — 당일 복습·신규 단어·퀴즈·필기 점수와 연속 학습일 추적

## 실행 방법

```bash
npm ci
npm run dev      # 개발 서버 (기본 포트 5173)
npm test         # Node 기본 테스트
npm run build    # 타입 검사 + 프로덕션 빌드
```

Node.js 22.24 이상을 권장합니다. 테스트는 별도 테스트 라이브러리 없이 Node의 기본 테스트 러너를 사용합니다.

## 단어 데이터 관리

`words.txt`의 원문을 수정한 뒤 다음 명령으로 `src/data/index.ts`를 재생성합니다.

```bash
npm run convert:words
```

품사·읽기 변환·예문·관련 단어 메타데이터는 `src/data/word-meta.ts`에서 관리합니다. 기존 단어 ID는 로마자 기반으로 유지되어 학습 기록과 호환됩니다.

## 콘텐츠 검수 파이프라인

```bash
npm run qa:content                 # JMdict 읽기·품사 대조와 규칙 검사
npm run qa:integrity               # 원문·생성 파일의 문자 스크립트와 데이터 무결성 검사
npm run qa:content:ai              # AI 직접 검토한 예문 88개 전체 대조
npm run qa:translate -- --limit=10 # 선택: MyMemory 번역·역번역 샘플
npm run qa:content -- --translations=reports/translations.csv
```

JMdict는 무시되는 `.cache` 디렉터리에 내려받고 리포트에 출처 URL과 SHA-256을 기록합니다. `qa:content:ai`는 `reports/ai-translations.csv`의 AI 직접 번역·역번역과 기존 한국어 번역 비교 판정을 사용합니다. 이는 Google·Papago·MyMemory 결과가 아니며 사람 검수도 아닙니다. MyMemory 샘플은 익명 한도 안에서 기본 10문장, 최대 25문장만 처리하며 AI 직접 검토 파일과 분리해 보관합니다.

결과는 `reports/content-review.csv`와 JSON 파일로 생성됩니다. `dictionary_checked`, `machine_checked`, `review_needed`, `conflict` 상태를 구분하며 자동 스크립트는 `verified`를 부여하지 않습니다. 자세한 상태 정의와 출처는 `reports/README.md`와 `scripts/content-qa/SOURCES.md`에 있습니다.

## 콘텐츠 참고사항

- 가나 읽기는 원문의 가나 표기를 우선 사용하고, 한자가 포함된 단어는 기존 로마자를 변환해 제공합니다.
- 예문 88개는 AI 생성 초안이며 `AI 예문 초안`으로 표시하고 나머지는 `기본 콘텐츠`로 표시합니다. AI 직접 번역·역번역과 규칙 검사를 마쳤지만 원어민 검수는 아직 필요하며, 자동 파이프라인은 사람 검수 상태(`verified`)를 부여하지 않습니다.
- 음성은 기본적으로 브라우저의 일본어 TTS를 사용합니다. `Word.audioUrl`에 라이선스가 확인된 음원 파일을 연결하면 해당 파일을 보통·느린 속도로 재생합니다.
- 필기 채점은 글자 윤곽 포함도, 위치 정확도, 획 수 일치도를 사용합니다. 기본 46자 획수는 [StudyX 히라가나](https://www.studyx.app/ja/kakijun/hiragana)·[가타카나](https://www.studyx.app/ja/kakijun/katakana) 필기 획순 표와 대조하고, 탁음(2획)·반탁음(1획)·작은 가나(원래 글자와 동일)는 그 규칙으로 계산합니다. 검증된 획순 SVG가 있는 글자는 경로 애니메이션을 사용하고, 없는 글자는 윤곽 애니메이션을 제공합니다.

## 기술 스택

React 18 + TypeScript + Vite + Tailwind CSS 4 + PWA (vite-plugin-pwa)

학습 진도와 설정은 브라우저 `localStorage`에 저장합니다. `showKoreanReading`은 기본 `true`이며 기존 `jp-vocab-progress-v2`와 새 설정이 없는 `v3` 데이터도 켜짐 상태로 마이그레이션합니다.

## 배포

GitHub Pages 또는 Netlify 등 정적 호스팅에 `dist` 폴더를 업로드하면 됩니다. GitHub Actions는 push 시 테스트와 프로덕션 빌드를 실행합니다.
