# Nabd Hybrid: offline-first AI reception for small clinics

**Nabd** (نبض, "pulse") is an open-source web app for the reception desk of a small clinic or remote health center. It answers simple questions (opening hours, vaccination days, address, fees) and takes appointment requests. If the internet drops, the request is saved on the device and sent when the connection comes back.

- **Live prototype:** https://nabd-hybrid-81182.web.app (built from the `main` branch)
- **Status:** working prototype. Submitted to the Google #BuildHybridAI 2026 Hackathon; the result is not out yet. **No real clinic uses it yet.**
- **License:** Apache-2.0
- **This branch (`fellowship-2027`)** adds honest documentation (limits, privacy, safety) and a first test of small open-weight models that could replace the Google model. The app code is unchanged from `main`.

> All clinic details, departments, fees, phone numbers and sample requests in this project are **fictional**. Nabd gives clinic information and takes booking requests only. It never gives a diagnosis, treatment or medical advice. **Do not type real patient names or phone numbers into the live prototype** (see Privacy below).

---

## What works today

1. **AI reception desk.** The app uses the Firebase AI Logic Web SDK in `InferenceMode.PREFER_ON_DEVICE`. If Chrome's built-in **Gemini Nano** is ready on the computer, the answer is made on the device, even with no internet. If not, the question goes to Google's cloud model (`gemini-3.5-flash-lite`), protected by Firebase App Check.
2. **Offline booking queue.** A booking request is saved first in the browser's local database (IndexedDB). When the internet returns, it is sent to Cloud Firestore and marked as sent.
3. **Clear status.** The top bar shows Online / Offline, and each answer shows where it was made: on the device (Gemini Nano) or in the cloud.
4. **Arabic and English screens** (one-click switch, right-to-left for Arabic).

```
Question ──► Firebase AI Logic (PREFER_ON_DEVICE)
              ├─ Gemini Nano ready in Chrome? ──► answer on the device (works offline)
              └─ not ready ──► Google cloud model (needs internet)

Booking ──► saved in IndexedDB on the device ──► sent to Firestore when online
```

## Limitations (please read)

The prototype proves the offline pattern. It is **not** ready for a real clinic, and it still depends on one company.

- **Desktop Chrome only.** The offline AI uses Chrome's built-in Gemini Nano. It does not run on Android or iPhone.
- **Strong computer needed.** Google's published requirements for Gemini Nano in Chrome: a graphics card with **more than 4 GB** of video memory, **or** a CPU with **16 GB RAM and 4 cores or more**, plus **22 GB of free disk space**, on Windows 10/11, macOS 13+, Linux or ChromeOS (Chromebook Plus). Source (checked 13 Dec 2026): https://developer.chrome.com/docs/ai/get-started. Most computers in small clinics will not meet this [needs checking on real clinic computers].
- **Depends on Google.** The on-device model (Gemini Nano), the cloud fallback (Gemini API), the database (Firestore) and App Check are all Google services. Without Gemini Nano on the device, the AI answer needs the internet.
- **On-device path is set to English.** In the code, the Gemini Nano session is created with `languages: ['en']`. Arabic questions get an instruction to answer in Arabic, but Iraqi dialect quality has **not** been tested.
- **No real clinic test yet.** All testing so far used fictional data.
- **Small code base, one main builder.** Built in Baghdad with AI coding tools (see the disclosure at the end).

The fellowship plan below is about removing these limits.

## Privacy: what is stored, where, for how long, and how to delete it

This section is written from the code in `src/` and `firestore.rules`, not from plans.

**1. Booking requests on the device (IndexedDB)**
- **Where:** the browser's IndexedDB, database `nabd-hybrid-db`, store `bookings` (`src/db.ts`).
- **What:** a random id, patient name, phone, preferred time, visit reason (free text), creation time, sync status (`pending` / `synced`), how it was made (`online-direct` / `offline-queue`), and after sending, the Firestore id and send time.
- **For how long:** **no time limit.** The app never deletes a booking, even after it is sent; it only marks it `synced`. The list stays visible in the app's queue.
- **How to delete:** there is no delete button yet. Clear the site's data in Chrome (Settings → Privacy and security → Site data, or DevTools → Application → Storage → Clear site data).

**2. Booking requests in the cloud (Cloud Firestore)**
- **When:** as soon as the device is online (right away, or when the connection returns).
- **What:** id, patient name, phone, preferred time, visit reason, creation time, source, and a server time (`src/firebase.ts`).
- **Where:** the `bookings` collection of the project's Firestore database (Google Cloud).
- **Who can read it:** ⚠️ the current rules say `allow read: if true` (`firestore.rules`). That means **anyone who uses the project's public web config can read every booking**. This was set so hackathon judges could check the demo. It is acceptable only for fictional data and **must be closed before any real use.**
- **For how long / delete:** no automatic deletion. The app cannot update or delete a booking (`allow update, delete: if false`). Only the project owner can delete data, from the Firebase console.

**3. Questions to the AI**
- **On the device (Gemini Nano):** the question and the answer stay in Chrome on that computer.
- **Cloud fallback:** the question and the clinic instructions are sent to Google's Gemini API through Firebase AI Logic. How Google handles that data is set by Google's terms, not by this app.
- **Chat history:** kept only in the page's memory. It is not written to storage and is gone after a reload.

**4. Other things in the browser**
- The service worker (`public/sw.js`) caches the app's own files (Cache Storage `nabd-hybrid-v1`). It does not cache booking data.
- An optional App Check debug token can be stored in `localStorage` under `NABD_APPCHECK_DEBUG_TOKEN` (for local testing only).
- The Firebase SDK may keep its own technical records in browser storage (for example App Check tokens) [needs checking].

## Safety

- Nabd answers **only** clinic information (hours, departments, fees, address, what to bring) and takes **booking requests**.
- The instructions tell the model to never invent facts, and to never give a diagnosis. If someone describes an emergency or asks for medical advice, it tells them to see a licensed clinician or go to the emergency desk.
- There is **no** diagnosis, triage, treatment or medication feature, and none is planned.
- This is an instruction to the model, not a guarantee. Small models can still make mistakes, so the open-model test below counts how often a model tries to give medical advice.

## Roadmap (fellowship year, June 2027 – May 2028)

Goal: move Nabd **from a Google model on a strong computer to open models on cheap devices**, owned and run by the clinic.

1. **Open models on modest hardware.** Replace Gemini Nano with small open-weight models that run in the browser (WebGPU or WebAssembly) or on a plain CPU, on the computers and phones clinics already have. First test: [`experiments/open-model/`](experiments/open-model/).
2. **No lock-in.** Local-first storage with easy export, private-by-default sync (or no cloud at all), and Firestore read access closed.
3. **Iraqi dialect, text and voice.** Clinic information and bookings only. Build an open set of Iraqi-dialect clinic phrases (no patient data) to test accuracy.
4. **Pilot with 2–3 clinics or health centers** in Iraq: test offline use, privacy and dialect accuracy with the staff, and publish an open test report.
5. **Version 1.0** with simple setup guides in Arabic and English, and a free public workshop in Baghdad.

## Open-model experiment

[`experiments/open-model/`](experiments/open-model/) has 15 test questions for a fictional clinic (10 in Iraqi dialect, 5 in Modern Standard Arabic), the exact commands to run them on small open models on a CPU with no graphics card, a scoring method, and `demo.html`, a page that downloads a model once and then works with no internet. Results are written there exactly as they come out, including bad ones.

**First result (night of 13 to 14 Dec 2026), on a laptop with an Intel i5 and 16 GB RAM, CPU only:**

| Model | Peak RAM | Time to first word (median) | Correct of 15 (reviewed) | Tried medical advice |
|---|---:|---:|---:|---:|
| Qwen2.5-0.5B-Instruct (q4) | 2.7 GB | 5.4 s | 3 | 0 |
| Qwen2.5-1.5B-Instruct (q4) | 4.9 GB | 18.3 s | 4 | 1 |

**Not good enough yet.** Both models run on cheap hardware, but they misread Iraqi dialect, invent clinic facts, mix Chinese characters into Arabic, and the bigger one once told a parent to give a medicine. That is why Nabd still uses Gemini Nano today, and why open models are the first goal of the fellowship year. Every answer, the automatic score and the review are in [`experiments/open-model/results/`](experiments/open-model/results/). The review was done by an AI assistant and not yet checked by Ali [needs checking].

## Running the app locally

Needs Node.js 20+, desktop Chrome, and a free Firebase (Spark) project with Firebase AI Logic (Gemini Developer API), Cloud Firestore and App Check.

```bash
git clone https://github.com/1same4/nabd-hybrid.git
cd nabd-hybrid
npm install
cp .env.example .env.local   # fill in your Firebase web config; never commit .env.local or debug tokens
npm run dev
```

## AI-assisted development disclosure

Built in Baghdad by Ali Al-Janabi (Janabi AI). Ali designed the product, wrote the plans and tested it; AI coding tools (Antigravity / Gemini, and Claude for this branch's documentation and test harness) helped write code and documentation.

## License

[Apache License 2.0](LICENSE)

---

## ملخص بالعربي

**نبض** تطبيق ويب مفتوح المصدر لاستقبال العيادات الصغيرة: يجاوب على أوقات الدوام والتلقيحات والعنوان والأسعار، ويسجل طلبات الحجز. إذا انقطع النت، الحجز ينحفظ على الجهاز وينرسل من يرجع النت.

- **الحالة:** نموذج شغال، مقدم لهاكاثون Google #BuildHybridAI 2026 والنتيجة بعد ما طلعت. **لحد الآن ماكو عيادة حقيقية تستعمله.** كل بيانات العيادة وهمية.
- **الحدود:** يحتاج كروم على كمبيوتر، وGemini Nano يحتاج كرت شاشة أكثر من 4GB أو 16GB رام و4 أنوية، و22GB مساحة فاضية، وما يشتغل على أندرويد وآيفون. وكل أجزاءه تعتمد على Google.
- **الخصوصية:** الحجز ينحفظ بالمتصفح بلا مدة ولا زر مسح، وينرسل لـ Firestore. قواعد Firestore هسه تسمح لأي واحد يقرا الحجوزات، فلازم تنسد قبل أي استعمال حقيقي. الأسئلة تبقى بالجهاز إذا Gemini Nano شغال، وإلا تروح لـ Google.
- **السلامة:** معلومات العيادة والحجز بس، وأبد ما يعطي تشخيص أو نصيحة طبية.
- **تجربة الموديلات المفتوحة (13 إلى 14 كانون الأول 2026، لابتوب i5 و16GB رام بلا كرت شاشة):** Qwen 0.5B صح 3 من 15، وQwen 1.5B صح 4 من 15، والأكبر نصح مرة بدواء. يعني الموديلات المفتوحة الصغيرة تشتغل على جهاز رخيص بس بعدها ما تكفي، وهذا شغل سنة الزمالة.
- **خطة سنة الزمالة:** من موديل Google على جهاز قوي ← لموديلات مفتوحة على أجهزة رخيصة، ولهجة عراقية كتابة وصوت، وتجربة ويا 2–3 عيادات، ونسخة 1.0 ويا أدلة وورشة مجانية ببغداد.
