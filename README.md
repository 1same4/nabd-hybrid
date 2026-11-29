# Nabd Hybrid — Offline-First AI Reception for Remote Health Centers

**Live Demo:** https://nabd-hybrid-81182.web.app

**Nabd Hybrid** (*"Hybrid Pulse"*) is an open-source Chrome web application built for the **Google #BuildHybridAI 2026 Hackathon**. It provides an offline-first AI reception desk for **hospitals and remote health centers** in weak-signal and outage-prone regions—so patients never face silence or lose an appointment request just because the internet dropped.

> **Disclaimer:** All health center details, departments, demo fees, and sample requests in **Remote Health Center** are 100% fictional. Nabd Hybrid provides clinic information and booking capture only and never offers medical diagnosis.

## What It Does

1. **Hybrid AI Reception Desk (`Firebase AI Logic`)**: Patients ask about clinic hours, childhood vaccinations, maternal care, basic lab fees, or health center location. Powered by the **Firebase AI Logic Web SDK** in `InferenceMode.PREFER_ON_DEVICE`, prompts run locally on Chrome's **Gemini Nano** first when cached on the device (even completely offline) and seamlessly fall back to cloud-hosted **Gemini Flash** (`gemini-3.5-flash-lite`) protected by **Firebase App Check** when online.
2. **Offline-Safe Appointment Queue (`IndexedDB` → `Cloud Firestore`)**: Patients submit appointment requests (name, phone, preferred time, department/reason). Requests are persisted immediately to local **IndexedDB** so weak signal never drops a visit request, then automatically synced to **Cloud Firestore** the moment connectivity returns.
3. **Live Signal & Runtime Transparency**: Clear top-bar pills display **Online / Offline Mode**, an offline alert banner during signal loss, and the exact inference runtime reported by `result.response.inferenceSource` (**On-Device · Gemini Nano** vs. **Cloud · Gemini Flash**).
4. **Bilingual UI**: English by default with a one-click Arabic (`العربية`) RTL toggle.

## How Hybrid Inference Works

```
Patient Question
       │
       ▼
Firebase AI Logic SDK (getGenerativeModel)
mode: InferenceMode.PREFER_ON_DEVICE
       │
       ├── Chrome Gemini Nano cached? ──► YES ──► Runs locally On-Device (works offline, zero cloud cost)
       │                                          result.response.inferenceSource === "on_device"
       │
       └── NO (unsupported browser / model not cached yet)
                  │
                  ▼
           Automatic Cloud Fallback ──► Gemini Developer API (gemini-3.5-flash-lite) + Firebase App Check
                                        result.response.inferenceSource === "in_cloud"
```

## Tech Stack (100% Free Tier)

- **Firebase AI Logic (`firebase/ai`)** — `GoogleAIBackend`, `InferenceMode.PREFER_ON_DEVICE`, `initializeDeviceModel()`
- **Firebase App Check (`firebase/app-check`)** — `ReCaptchaEnterpriseProvider` (plus local debug token support via gitignored `.env.local`)
- **Cloud Firestore (`firebase/firestore`)** — synced appointment requests with field-validated security rules (`firestore.rules`)
- **Firebase Hosting** — static web deployment with an offline-caching Service Worker (`public/sw.js`)
- **IndexedDB** — durable client-side offline appointment queue
- **Vite + TypeScript** — lightweight, zero-bloat bundle

## Running Locally

### Prerequisites
- Node.js 20+
- Google Chrome Desktop (139+ recommended; verified on Chrome 158 with 16 GB RAM for Gemini Nano on-device support)
- A free **Firebase Spark** project with **Firebase AI Logic (Gemini Developer API)**, **Cloud Firestore**, and **App Check** configured

### Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/1same4/nabd-hybrid.git
   cd nabd-hybrid
   npm install
   ```

2. Configure environment variables from `.env.example` into `.env.local` (never commit `.env.local` or App Check debug tokens).

3. Run locally or build & deploy:
   ```bash
   npm run dev
   npm run build
   npx firebase-tools deploy --only hosting,firestore:rules
   ```

## AI-Assisted Development Disclosure

Built in Baghdad by Ali Al-Janabi (Janabi AI) with the assistance of AI coding tools (Antigravity / Gemini) for scaffolding, TypeScript implementation, documentation, and verification workflows.

## License

Licensed under the [Apache License 2.0](LICENSE).
