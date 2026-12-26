# BE PREP — Business English Exam (v3.0.1)

Static website for supplementary exam practice. No backend or build tools required.

## Deploy to GitHub Pages
1. Upload all files from this folder to the repository root: `index.html`, `data.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`.
2. In GitHub open **Settings → Pages**. Select **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
3. Open the published HTTPS address. On supported browsers, use the install prompt or browser menu → Install app / Add to Home Screen.

## Features
- All original exam topics, vocabulary, definitions, translation and reading passages.
- Local username profile and local-only progress storage (no account server, no cross-device sync).
- Spaced repetition with due dates; missed words return sooner.
- Personal study suggestions, 10-minute sessions, quick blitz, favorites, XP levels and streaks.
- Unit analytics, translation accuracy, exam count, CSV/JSON export and print-to-PDF.
- Optional voice recording (kept in the current page) and browser-dependent English speech recognition.
- PWA install support and basic offline caching after the first successful load.
- Light/dark theme and responsive mobile/desktop layout.

## Important limitations
Automatic translation checks use keyword matching and cannot reliably assess grammar or full meaning. Speech recognition availability depends on the browser and device; it is not a formal pronunciation score. Reading difficulty labels are approximate. Progress is stored in this browser on this device only.

This is a supplementary study tool and does not replace course materials, classes, independent study or official exam preparation.


### Голосовые задания (тестовый режим)
Голосовой тренажёр экспериментальный: распознавание и запись зависят от браузера и разрешений устройства. При сбое можно нажать «Пропустить задание» и перейти к следующему вопросу. Распознавание оценивает только примерное совпадение содержания, не произношение.


## Local data and privacy (3.1.0)
BE PREP is a static GitHub Pages app. It has no VPS, app-owned backend, database, or cross-device synchronization. Browser-native speech recognition may rely on the browser vendor's own service and internet connection, depending on browser settings. Progress is stored in this browser using localStorage. Voice recordings exist only temporarily in the current page session and are not uploaded. Use the JSON export regularly to back up progress; clearing browser site data can erase it.
