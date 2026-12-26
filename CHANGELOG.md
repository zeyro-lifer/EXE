# Changelog

## 3.1.0 — Reliability and study quality
- Hardened voice recording and speech-recognition lifecycle; stale callbacks are ignored after skipping.
- Skip now aborts recognition, stops microphone tracks, clears playback and resets voice controls.
- Added explicit experimental voice-lab notice and clearer browser/microphone error guidance.
- Improved translation feedback caveats and added a local readiness estimate plus a date-based study plan.
- All progress, plans, ratings and recordings remain local; no VPS, app-owned backend, database or cross-device sync added. Native browser speech recognition may use the browser vendor's own service depending on implementation.

## 3.0.1 — Voice Lab test mode
- Added a clear experimental-mode notice and instructions to the speaking voice tasks.
- Added a dedicated “Skip task” control to move to another speaking question when microphone access, recording, or speech recognition fails.
- Improved error feedback for unsupported browsers and microphone/recognition failures.
- Made recognized speech output text-safe.
- Bumped the service-worker cache version so GitHub Pages clients can receive the update.


## 3.0.0 — 2026-12-26
- Major feature release: personalized study planner and weak-Unit recommendations.
- Added timed 10-minute training sessions and a five-task quick blitz.
- Added scheduled spaced repetition: missed words return after 10 minutes; remembered words move through 1/3/7/14-day intervals.
- Added favorites, XP levels, daily streak tracking and detailed per-Unit analytics.
- Added translation accuracy, exam completion history and user self-assessed exam scores.
- Added JSON backup, CSV statistics export and print-to-PDF.
- Added optional on-device voice recording and browser speech recognition where supported; transcript keyword coverage is only an approximate content check, not phonetic scoring.
- Added approximate reading difficulty labels, optional sound effects and PWA installation/offline caching.
- Preserved local profile, existing exam materials, light/dark theme and mobile/desktop layout.
- Achievements intentionally not included.
