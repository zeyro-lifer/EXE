# BE PREP 5.0.0

Student-friendly local-first exam preparation website for English for Economics.

## Run / publish

This is a static website. Upload the contents of this folder to a GitHub Pages repository (keep the files together in the published root). No VPS, custom backend, or server-side study-data storage is required.

For local testing, serve the folder from a local static HTTP server. Some browser features (PWA installation, microphone APIs, WebGPU) require HTTPS or localhost.

## Main sections

- **Учёба:** course questions, vocabulary/glossary, interactive vocabulary cards, definitions, translation and speaking practice, reading.
- **Экзамен:** the exam simulator and targeted exam practice.
- **Прогресс:** learning statistics, results, and **Работа над ошибками**.

The top-right menu opens the three main spaces. The contextual strip below the top bar provides quick movement between related tools without returning to the home screen.

## Vocabulary cards

- Opening cards from a Unit's vocabulary context starts with that Unit.
- Opening cards independently starts with all 170 vocabulary entries.
- The student can choose sequential or shuffled order.
- Card modes: multiple choice and typed Russian translation.
- One answer per card per pass. Incorrect answers are locked, the correct translation is displayed, and the next card becomes available.
- Topic answers, RU→EN translation, speaking checks, vocabulary cards, and completed exam items feed the same error centre.
- Errors are saved locally and can be retried from **Прогресс → Работа над ошибками**; each review item also has one attempt.

## Local storage and privacy

- Existing keys are preserved: `beprep-state`, `beprep-user`, `beprep-theme`, and `beprep-ai-chat-v1`.
- Learning progress and error history are stored in the browser's localStorage on the current device.
- There is no BE PREP backend, VPS, account sync, or cloud storage for student progress.
- Clearing browser data can erase progress. Export a JSON backup regularly.
- GitHub Pages serves the static site; normal hosting/network requests still occur.
- L.E.X. downloads its WebLLM code/model from external hosting on first use and runs inference locally when supported. Browser cache eviction may require another download.
- Browser speech recognition may use the browser/vendor's speech service; this is separate from BE PREP's local progress storage.

## Assessment limitations

Automated free-text grading uses keyword and accepted-variant matching. It is a practice aid, not a guaranteed semantic, grammar, pronunciation, or official exam assessment. The trial-exam score is an estimate and should be presented as such.

## Vocabulary Unit mapping

The source vocabulary export contained ordered entries but no explicit `unit` property. BE PREP 5.0.0 assigns Unit membership using the ordered topical blocks in the original vocabulary list and the course glossary: Unit 1 entries 1–28 plus company abbreviations (HR, MD, CEO, R&D, IT, PR, CFO); Unit 3 entries 29–52 plus global-economy abbreviations; Unit 2 entries 53–114; Unit 4 entries 115–154 plus ATM. The exact index mapping is documented in `v5.js`.

## Files

- `index.html` — application shell and existing study/exam tools.
- `data.js` — course dataset (170 vocabulary entries, 100 definitions, 56 questions, 15 translations, 4 readings).
- `v5.js` — 5.0.0 navigation, context-aware cards, one-attempt logic, and error centre.
- `ai-tutor.js` — L.E.X. local AI tutor and fallback.
- `sw.js` / `manifest.webmanifest` — PWA support.
