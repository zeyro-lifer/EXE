# BE PREP — Changelog

## 5.0.0 — Learning-first redesign

- Reworked the entry experience around three clear actions: check knowledge, start studying, and take a trial exam.
- Replaced the always-visible sidebar with one compact top-corner menu containing three spaces: Study, Exam, and Progress.
- Added a persistent contextual sub-navigation strip inside each space; all existing learning pages remain reachable without returning to the home screen.
- Added Unit-aware vocabulary filtering and a direct Unit → vocabulary cards transition. Opening cards independently from the home/menu starts with the complete 170-word course deck.
- Added sequential and shuffled card order, plus objective card modes: multiple choice and typed Russian translation.
- Each card accepts one answer per pass. A wrong answer is locked, the correct translation is shown, and the student moves forward; no self-rating or repeated guessing.
- Added a local "Работа над ошибками" centre with Unit/type filters, attempt history, and a dedicated retry flow. A successful retry marks an error as mastered while retaining its history.
- Added one-attempt checking to RU→EN translation practice and topical speaking questions; incorrect answers are recorded in the error centre.
- Replaced self-marked “learned” buttons in the topic list with automatic answer checking.
- Kept the Russian translation visible in the vocabulary glossary and added explicit Unit labels.
- Removed self-rating controls from speaking readiness and retired the old self-rated flashcard flow from the visible interface.
- Preserved the existing course dataset, local storage keys, L.E.X. WebLLM integration, PWA structure, exam simulator, and theme setting.
- Updated app metadata and service-worker cache to 5.0.0.

### Important limitations

- The automatic free-text checks remain heuristic; they cannot guarantee full semantic, grammatical, or pronunciation assessment.
- Vocabulary Unit membership is assigned from the ordered topical blocks in the original vocabulary list and course glossary because the exported vocabulary objects did not contain Unit metadata. The mapping is explicit in `v5.js`.
- Browser, microphone, and WebGPU behaviour still requires testing on the target devices and browsers. This build has been statically checked, not fully field-tested.

## 4.1.0 — Practice feedback and exam scoring
- Added topic-aware speaking practice, answer feedback, reading difficulty selection, and automatic estimated exam scoring.
- Improved voice task lifecycle and manual fallback.

## 4.0.0 — Local AI Tutor
- Added the local WebLLM-based L.E.X. assistant with a deterministic course-search fallback.
