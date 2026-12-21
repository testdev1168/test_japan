# 콘텐츠 검수 리포트 안내

`content-review.csv`, `content-review.json`, `content-review-summary.json`은 `npm run qa:content:ai` 등으로 자동 생성하므로 직접 수정하지 않습니다. `content-review.json`과 `translation-input.csv`는 로컬에서 다시 생성되는 파일입니다. `c7aef3b`가 붙은 과거 스냅샷은 변경하지 않고 보존합니다.

## 파일별 역할

- `content-review.csv` — Notion, Excel, Google Sheets에서 보기 좋게 펼친 검수 목록입니다.
- `content-review.json` — 세부 검사 결과와 유사도 지표를 담은 전체 리포트입니다.
- `content-review-summary.json` — 상태·규칙별 건수와 JMdict 사전 출처를 요약합니다.
- `translation-input.csv` — 번역 제공업체에 보낼 예문 목록입니다.
- `ai-translations.csv` — 단어 예문 453개 전체의 AI 직접 번역, AI 역번역, 기존 한국어 번역 비교 결과입니다. 기존 보조 검토 88개와 신규 초안 365개가 포함됩니다.
- `example-coverage.json` — 예문 범위, 대상어, 빈칸 문제, 검토 상태와 문자 검사의 요약입니다.
- `translations.csv` — 전체 AI 검토와 분리한 10개 MyMemory 샘플입니다.
- `RESOLVED.md` — 이미 수정한 문제와 현재 검수 범위를 시간순으로 기록합니다.

## 상태의 의미

- `dictionary_checked`: 선택한 JMdict 항목과 읽기·품사가 규칙 경고 없이 일치합니다.
- `integrity_checked`: 원문과 생성 단어 데이터가 문자 스크립트·필드·알려진 읽기·파일 간 일치 검사를 통과했습니다.
- `machine_checked`: 번역과 역번역에 규칙 경고가 없습니다. 사람 검수나 외부 번역업체의 승인을 뜻하지 않습니다.
- `review_needed`: 증거가 없거나 경고가 있어 추가 확인이 필요합니다.
- `conflict`: 규칙이 구체적인 불일치를 발견했습니다.
- `verified`: 사람 검수 전용 상태이며 자동 파이프라인은 부여하지 않습니다.

## AI 검토 증거의 한계

`AI_DIRECT` 행의 `ai_review_status`는 AI가 기존 한국어 번역과 비교한 결과입니다. `aligned`는 원문 수정이 필요 없다고 판단한 것, `corrected`는 원문을 수정한 것, `review_needed`는 계속 확인이 필요한 것입니다. 이는 사람의 결정이 아닙니다. 같은 AI 세션이 번역과 역번역을 만들었으므로 `engine_b`는 비어 있으며 독립적인 두 엔진의 일치도 주장하지 않습니다.

2026-12-21 기준 AI 비교 상태는 `aligned` 422건, `corrected` 25건, `review_needed` 6건입니다. 최신 자동 리포트는 910행이며 예문 `machine_checked` 445건·`review_needed` 8건, 읽기 `dictionary_checked` 448건·`review_needed` 5건이고 `conflict`는 0건입니다. 검토 필요 항목을 성공한 것처럼 바꾸지 않습니다.

신규 문법·읽기·듣기·모의시험 콘텐츠는 `ai-translations.csv`의 단어 예문 453개 증거에 포함되지 않습니다. 해당 콘텐츠는 `AI 생성 초안`이며 데이터 무결성과 화면 테스트로 구조를 검증했습니다. 모든 신규 콘텐츠는 원어민 검수가 아닙니다.

## 실행과 출처

```bash
npm run qa:examples       # 예문 범위·상태·빈칸 문제·문자 검사
npm run qa:content:ai     # AI 번역 증거를 포함한 전체 리포트 생성
npm run qa:integrity      # 원문·생성 파일 무결성 검사
```

JMdict에서 얻은 읽기, 품사 코드, 항목 ID의 출처는 Electronic Dictionary Research and Development Group이며 Creative Commons Attribution-ShareAlike 4.0 조건을 유지합니다. 자세한 출처 URL과 제공업체 제한은 `scripts/content-qa/SOURCES.md`에 있습니다.
