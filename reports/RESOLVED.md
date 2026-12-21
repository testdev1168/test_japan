# Resolved content issues

The following issues were found by the QA pipeline and corrected in the source data. Existing word IDs were preserved.

| Word | Previous | Corrected | JMdict entry |
|---|---|---|---|
| 午前 | ごげん / gogen | ごぜん / gozen | 1269060 |
| 映画館 | えいかん / eikan / 에이칸 | えいがかん / eigakan / 에이가칸 | 1173750 |
| 店員 | てにん / tenin / 테닌 | てんいん / ten'in / 텐인 | 1440670 |
| 大好き | i-adjective | na-adjective | 1413660 |

The latest report has no `dictionary_reading_mismatch` conflicts. Five reading items still need review: four without a matching JMdict entry and one with only a partial match for multiple readings. These are not automatically changed.

Translation coverage is intentionally partial: 10 examples were processed with MyMemory and back-translation. Seven passed the current rules, three need review, and the remaining 78 examples have not been sent to the translation provider.
