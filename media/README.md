# Exercise media / وسائط التمارين

This folder holds the exercise demonstration frames used by the technique guide inside the app.

- `<slug>.jpg` — start frame (frame 0) for the exercise whose id/slug is `<slug>`.
- `<slug>-1.jpg` — end frame (frame 1); the in-app player animates between the two frames.

Source: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) — **Unlicense** (public domain).

The app is local-first: it loads `media/<slug>.jpg` when present and falls back to
`https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/<slug>/0.jpg` otherwise.
The service worker caches remote frames after the first view so the guide keeps working offline.

To rebuild this folder for all 880 exercises run `tools/fetch-media.ps1` (requires the GitHub connector CLI).

المجلد يحتوي على إطارات العرض لكل تمرين: `<slug>.jpg` لبداية الحركة و`<slug>-1.jpg` لنهايتها،
ويعرض التطبيق الحركة بتسلسل بين الإطارين مع زر تشغيل/إيقاف.
