# BE PREP 5.0.0 — build checks

## Confirmed in the packaged source

- Course dataset counts: 170 vocabulary entries, 100 definitions, 56 exam questions, 15 translation tasks, 4 reading passages.
- Existing localStorage identifiers are retained: `beprep-state`, `beprep-user`, `beprep-theme`, `beprep-ai-chat-v1`.
- New state (`mistakes`, `cardAttempts`, `cardCorrect`, `cardWrong`) is stored inside the existing `beprep-state` object; no new server storage is introduced.
- Unit-specific vocabulary ranges are encoded explicitly in `v5.js` based on the ordered vocabulary source list and the course glossary.
- Service-worker cache key and app metadata are updated to 5.0.0; `v5.js` is included in the PWA asset list.

## Automated checks performed

- `node --check` passed for `v5.js`, `data.js`, and `ai-tutor.js`.
- Extracted inline JavaScript from `index.html` passed `node --check`.
- Dataset cardinality check passed for all five course collections.
- ZIP archive integrity check is performed after packaging.

## Not yet field-tested

A full interactive browser test was attempted, but the available browser environment blocks both localhost and `file://` navigation by organization policy. Therefore this package must still be tested in a normal browser after publishing to GitHub Pages, especially:

1. Mobile layout and top-right section menu.
2. Unit 2 vocabulary → Unit 2 cards context.
3. Opening cards independently → all 170 words, sequential/shuffled.
4. One-attempt lockout and automatic error capture.
5. Error retry for vocabulary, translation, definitions, speaking and exam items.
6. L.E.X. WebGPU startup and fallback mode.
7. Microphone and speech-recognition behaviour on target browsers.
8. PWA offline behaviour and migration of an existing 4.1.0 local progress backup.

The automatic exam and free-text checks remain heuristic practice estimates, not official or guaranteed semantic/grammar/pronunciation grading.
