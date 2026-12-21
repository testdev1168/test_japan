# Resolved content issues

The following issues were found by the QA pipeline and corrected in the source data. Existing word IDs were preserved.

## Dictionary corrections

| Word | Previous | Corrected | JMdict entry |
|---|---|---|---|
| 午前 | ごげん / gogen | ごぜん / gozen | 1269060 |
| 映画館 | えいかん / eikan / 에이칸 | えいがかん / eigakan / 에이가칸 | 1173750 |
| 店員 | てにん / tenin / 테닌 | てんいん / ten'in / 텐인 | 1440670 |
| 大好き | i-adjective | na-adjective | 1413660 |

The latest report has no `dictionary_reading_mismatch` conflicts. Five reading items still need review: four without a matching JMdict entry and one with only a partial match for multiple readings. These are not automatically changed.

## Korean reading integrity corrections

| Word | Previous | Corrected |
|---|---|---|
| 明後日 | 앗테 | 아삿테 |
| エアコン | 에акон (Cyrillic mixed) | 에어컨 |
| テーブル | 테ブル (Katakana mixed) | 테이부루 |
| 消防署 | 쇼보ショ (Katakana mixed) | 쇼보쇼 |

`vocab-n5.txt` was also synchronized with the earlier `午前`, `映画館`, and `店員` corrections in `words.txt`. Word IDs and romaji-based storage identities remain unchanged. `npm run qa:integrity` now checks both source files and the generated data for script mixing, abnormal Unicode, known reading regressions, and cross-file mismatches.

## Direct AI translation review

On 2026-12-21, all 88 examples received a direct AI Korean translation, an AI Japanese back-translation, and a comparison with the existing Korean translation. The provider label is `AI_DIRECT`; no Google, Papago, or MyMemory result is represented as part of this full review. The same AI session produced the translation and back-translation, so this is not independent engine agreement or human verification.

Seventy-nine existing translations were marked `aligned`. These nine were corrected:

| Example | Previous Korean | Corrected Korean | Reason |
|---|---|---|---|
| おはようございます。今日はいい天気ですね。 | 안녕하세요. 오늘은 좋은 날씨네요. | 좋은 아침이에요. 오늘은 날씨가 좋네요. | 아침 인사 의미 반영 |
| こんにちは、ミニさん。 | 안녕하세요, 민지 씨. | 안녕하세요, 미니 씨. | 미니さん 이름 오역 수정 |
| こんばんは。ゆっくり休んでください。 | 안녕하세요. 푹 쉬세요. | 좋은 저녁이에요. 푹 쉬세요. | 저녁 인사 의미 반영 |
| ありがとう、助かりました。 | 고마워, 도움됐어. | 고마워, 도움이 됐어. | 자연스러운 한국어 표기 |
| 試験、がんばってください。 | 시험, 힘내세요. | 시험 잘 보세요. 힘내세요. | 자연스러운 요청 표현 |
| ただいま。今日は疲れた。 | 다녀왔습니다. 오늘은 피곤하네요. | 다녀왔습니다. 오늘은 피곤했어. | 疲れた의 완료 뉘앙스 반영 |
| おかえりなさい。遅かったね。 | 어서 오세요. 늦었네요. | 어서 들어오세요. 늦었네. | 돌아온 사람에게 하는 인사와 화법 반영 |
| 日本語がわかる。 | 일본어를 알다. | 일본어를 이해하다. | わかる의 이해 의미 반영 |
| 何をする？ | 무엇을 하다? | 뭐 해? | 비격식 의문문에 맞는 자연스러운 표현 |

After also fixing a false positive that treated the lexicalized apology `すみません` as a negative verb ending, all 88 examples are `machine_checked`; no example remains `review_needed` or `conflict` under the current rules. This does not replace native-speaker review. The earlier 10-item MyMemory sample remains separately in `reports/translations.csv` and is not mixed into the 88-item direct-AI evidence.

## 2026-12-21 — N5 확장과 예문 453개 AI 보조 검토

- 기존 검토 증거 88개를 보존하고 신규 예문 365개의 AI 직접 번역·역번역 및 비교 증거를 추가해 `ai-translations.csv`가 453행이 되었습니다. 기존 88개는 `ai_reviewed`, 신규 365개는 `ai_draft`로 구분합니다.
- 전체 AI 비교 상태는 `aligned` 422건, `corrected` 25건, `review_needed` 6건입니다. 검토 필요 ID는 `w-genki`, `w-keitai`, `w-obasan`, `w-tsumaranai`, `w-ni`, `w-ane`이며 검토를 통과한 것처럼 변경하지 않았습니다.
- `八時→8시` 같은 한자 숫자 11건의 오탐을 숫자의 실제 값을 비교하도록 수정했습니다. 한국어 고유어 수사는 기존 검사 범위를 유지하고 실제 숫자 불일치는 계속 오류로 탐지하는 회귀 테스트를 추가했습니다.
- `危ない`, `つまらない`를 부정 동사로 오인하거나 한국어 `모르겠습니다`를 부정 표현으로 인식하지 못하던 규칙도 수정했습니다. 검사 통과 기준을 낮추지 않았습니다.
- 최신 `content-review` 리포트는 910행이며 예문 `machine_checked` 445건·`review_needed` 8건, 읽기 `dictionary_checked` 448건·`review_needed` 5건이고 `conflict`는 0건입니다. 남은 역번역 유사도 경고 2건과 읽기 검토 5건은 그대로 보관합니다.
- 신규 문법 20항목, 읽기·듣기 지문 6개, 미니 모의시험 20문항은 단어 예문 번역 증거에 포함되지 않는 `AI 생성 초안`입니다. 데이터·화면 테스트로 구조를 검증했지만 원어민 검수는 이번 작업 범위에서 제외했습니다.
- 과거 `c7aef3b` 리포트와 소스 스냅샷은 수정하지 않았습니다.
