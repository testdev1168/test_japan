# Content QA sources

## JMdict

- Project: https://www.edrdg.org/jmdict/j_jmdict.html
- License: https://www.edrdg.org/edrdg/licence.html
- Default download: https://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz
- Fallback mirror used when the official host is unavailable: https://github.com/eagleflo/jisho/blob/main/JMdict_e.gz

The dictionary file is downloaded into the ignored `.cache` directory and is not committed. Every report records the exact source URL, download time, and SHA-256 hash. Set `JMDICT_URL` to use a different official or mirrored file.

JMdict is provided by the Electronic Dictionary Research and Development Group under Creative Commons Attribution-ShareAlike 4.0. Derived readings, part-of-speech codes, and entry IDs in reports retain the applicable license and attribution requirements.

## Direct AI review

`reports/ai-translations.csv` was produced by the AI assistant's own multilingual generation during this review session. It does not use Google Translate, Papago, MyMemory, or another external translation provider. The assistant translated each Japanese example into Korean, generated a Japanese back-translation, and compared the result with the existing Korean example.

The translation and back-translation came from the same AI session, so the back-translation is not independent evidence and `engine_b` remains empty. Similarity and dictionary rules are auxiliary checks only. `aligned`, `corrected`, and `review_needed` are machine-assisted judgments; none is human verification, and the pipeline never assigns `verified`.

## MyMemory

- API specification: https://mymemory.translated.net/doc/spec.php
- Usage limits: https://mymemory.translated.net/doc/usagelimits.php
- Terms: https://mymemory.translated.net/doc/terms.php

The translation runner uses anonymous API access and does not store credentials. Official usage-limit information describes a 5,000-character daily anonymous allowance. The runner defaults to 10 items, caps a run at 25 items and 5,000 estimated characters, translates sequentially, and stops on quota errors. Translation output remains subject to the provider's terms and must be reviewed before redistribution.
