# Madar · مدار — Exercise & Nutrition PWA

A premium offline-first training & nutrition web app (installable as a PWA), fully bilingual Arabic (RTL) / English (LTR), with an AI coach, Health Connect / Samsung Watch import, and a complete **880-exercise library**.

## Highlights

- **880-exercise library** — every exercise has a technique guide, target muscle, secondary muscles, equipment, level, mechanic, category and force direction.
- **Animated technique demo** — the start and end frames of every exercise are shown in-app with play/pause at the exercise tempo.
- **Bilingual** — Arabic and English names, muscle groups, equipment, levels and categories; full RTL/LTR support.
- **Programs** — a 4-week split with home vs. full-gym plans, progressive set/weight advancement, per-cycle exercise rotation and automatic load suggestions.
- **AI coach** — configurable provider (own key or proxy), weekly plan generation, meal-plan generation and photo → calorie/macro estimation.
- **Data** — encrypted IndexedDB vault, CSV export/import, backups; health data never enters the calorie math unless you explicitly enable it.
- **Samsung Watch / Health Connect** — steps, sleep, heart rate, weight, distance and activity energy import with unit-aware parsing.
- **Offline** — service worker precache plus a runtime image cache; local media first, remote fallback.

## Run locally

```
start-app.cmd          # Windows launcher (starts the local server)
# or
powershell -ExecutionPolicy Bypass -File server.ps1
```

Then open <http://127.0.0.1:8765/index.html>.

## Install on a phone

Serve the folder over HTTPS (or use your own hosting) and use "Add to Home Screen". The manifest, icons and service worker are already configured. The app is a local-first PWA; media images for the full library load from the public dataset and are cached by the service worker after first view.

## Project layout

| Path | Purpose |
| --- | --- |
| `index.html` | App shell, view containers, script tags |
| `assets/styles.css` | Design system (glass layers, motion, type scale) |
| `assets/i18n.js` | AR/EN dictionary |
| `assets/content.js` | Program, curated exercises, foods, meals, media map, DB bridge |
| `assets/exercises-db.js` | Generated 880-exercise dataset (rows + instruction steps) |
| `assets/exercises-ar.js` | Arabic naming, label dictionaries and the technique-guide generator |
| `assets/ai.js` | AI provider, coach, plan generation, vision |
| `assets/app.js` | State, encrypted vault, router, dashboard, workout engine |
| `assets/views.js` | Nutrition, coach, progress, watch, settings, exercise library |
| `sw.js` | Service worker (precache + runtime image cache) |
| `media/` | Exercise photos (local-first) |
| `tools/fetch-media.ps1` | Bulk media fetcher for the exercise dataset |

---

## مدار · Madar — تطبيق التمارين والتغذية

تطبيق ويب متقدم (PWA) يعمل دون اتصال، بواجهة عربية (RTL) وإنجليزية (LTR)، مع مدرب ذكاء اصطناعي، وربط Samsung Watch، و**مكتبة كاملة بـ880 تمريناً**.

### أبرز المزايا

- **مكتبة 880 تمريناً** — لكل تمرين دليل أداء، عضلة مستهدفة، عضلات مساعدة، معدة، مستوى، أسلوب حركة، نوع، واتجاه القوة.
- **عرض الأداء المتحرك** — إطارات البداية والنهاية لكل تمرين مع تشغيل/إيقاف وفق سرعة الحركة.
- **ثنائي اللغة** — أسماء ومصطلحات ومجموعات عضلات عربية وإنجليزية كاملة.
- **برامج** — برنامج 4 أسابيع،，环境 بين المنزل والجيم، تدرّج المجموعات والأوزان، ودوران التمارين بين الدورات مع اقتراح حمل تالٍ.
- **مدرب ذكاء اصطناعي** — مزوّد قابل للتهيئة (مفتاحك أو وسيط)، توليد خطة الأسبوع، خطة الوجبات، وتقدير السعرات من صورة الوجبة.
- **البيانات** — خزنة مشفّرة في IndexedDB، تصدير/استيراد CSV، نسخ احتياطية؛ البيانات الصحية لا تدخل حسابات السعرات إلا بفعالك.
- **Samsung Watch / Health Connect** — استيراد الخطوات والنوم والنبض والوزن والمسافة وسعرات النشاط مع تحويل الوحدات.
- **دون اتصال** — Service Worker يخزّن الملفات والصور؛ الصور محلية أولًا مع بديل远程.

### التشغيل محليًا

```
start-app.cmd          # مُشغّل ويندوز (يشغّل الخادم المحلي)
# أو
powershell -ExecutionPolicy Bypass -File server.ps1
```

ثم افتح <http://127.0.0.1:8765/index.html>.

### التثبيت على الجوال

اعرض المجلد عبر HTTPS (أو استخدم استضافة خاصة) ثم اختر "إضافة إلى الشاشة الرئيسية". ملف البيان والأيقونات وService Worker جاهزة. الصور تُحمَّل من مصدر البيانات العلني وتُخزَّن تلقائيًا بعد أول عرض.

### المصادر والتراخيص

- تمارين free-exercise-db — رخصة Unlicense.
- القيم الغذائية من USDA FoodData Central.
