# Nabd Hybrid — Offline-First AI Clinic Reception

**Live Demo:** https://nabd-hybrid-81182.web.app

**Nabd Hybrid** (*"Hybrid Pulse"*) is a lightweight Chrome web application built for the **Google #BuildHybridAI 2026 Hackathon**. It serves as an offline-first AI reception desk for a fictional physiotherapy clinic (**Demo Physio Clinic**), designed for clinics in regions with unstable internet connectivity—such as Iraq—where sudden network drops cause missed patient questions and lost appointment bookings.

> **Disclaimer:** All clinic information, services, prices, and booking entries in this demo are 100% fictional. No real clinic or patient data is used.

## What It Does

1. **Hybrid AI Reception Q&A (`Firebase AI Logic`)**: Patients ask about working hours, physiotherapy services, prices, or clinic location. The app runs through the **Firebase AI Logic Web SDK** configured with `InferenceMode.PREFER_ON_DEVICE`, executing locally on Chrome's built-in **Gemini Nano** when available (even in Airplane Mode) and seamlessly falling back to cloud-hosted **Gemini Flash** when on-device inference is unavailable.
2. **Offline-First Appointment Booking (`IndexedDB` → `Cloud Firestore`)**: Patients submit a booking request (name, phone, preferred time, reason). Every booking is written to local **IndexedDB** first so nothing is lost during an outage, and automatically syncs to **Cloud Firestore** the moment connectivity returns.
3. **Live Runtime & Connectivity Badges**: Clear status pills show whether the browser is **Online/Offline**, where the last AI answer actually executed (**On-Device · Gemini Nano** vs. **Cloud · Gemini Flash**, read directly from `result.response.inferenceSource`), and whether Gemini Nano is ready or downloadable.
4. **Bilingual UI**: English by default with a one-click Arabic (`العربية`) RTL toggle.

## How Hybrid Inference Works

```
Patient Question
       │
       ▼
Firebase AI Logic SDK (getGenerativeModel)
mode: InferenceMode.PREFER_ON_DEVICE
       │
       ├── Chrome Gemini Nano ready? ──► YES ──► Runs locally On-Device (works offline, zero cloud latency/cost)
       │                                         result.response.inferenceSource === "on_device"
       │
       └── NO (unsupported browser / model not downloaded yet)
                  │
                  ▼
           Automatic Cloud Fallback ──► Gemini Developer API (gemini-2.5-flash-lite) + Firebase App Check
                                        result.response.inferenceSource === "in_cloud"
```

## Tech Stack (100% Firebase Spark Free Tier)

- **Firebase AI Logic (`firebase/ai`)** — `GoogleAIBackend`, `InferenceMode.PREFER_ON_DEVICE`, `initializeDeviceModel()`
- **Firebase App Check (`firebase/app-check`)** — `ReCaptchaV3Provider` / debug token support for local development
- **Cloud Firestore (`firebase/firestore`)** — synced appointment requests with schema-validated security rules
- **Firebase Hosting** — static web deployment with an offline-caching Service Worker (`public/sw.js`)
- **IndexedDB** — durable client-side offline booking queue
- **Vite + TypeScript** — fast, minimal bundle

## Running Locally

### Prerequisites
- Node.js 20+
- Google Chrome Desktop (139+ recommended; tested on Chrome 158 with 16 GB RAM for Gemini Nano CPU/GPU inference)
- A free **Firebase Spark** project with **Firebase AI Logic (Gemini Developer API)** and **Cloud Firestore** enabled

### Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/1same4/nabd-hybrid.git
   cd nabd-hybrid
   npm install
   ```

2. Create a local environment file from the template:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your standard Firebase Web App config (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, etc.). Never commit `.env.local` or App Check debug tokens.

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open the app in Chrome, click **Download Gemini Nano for Offline Use** (one-time model download), and test both online and Airplane Mode!

### Build & Deploy to Firebase Hosting

```bash
npm run build
npx firebase-tools deploy --only hosting,firestore:rules
```

## AI-Assisted Development Disclosure

This project was built by Ali Al-Janabi (Janabi AI) with the assistance of AI coding tools (Antigravity / Gemini) for scaffolding, TypeScript implementation, documentation, and testing workflows.

## License

Licensed under the [Apache License 2.0](LICENSE).
