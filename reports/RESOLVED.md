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
