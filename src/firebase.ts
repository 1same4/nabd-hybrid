import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  InferenceSource,
  type GenerativeModel,
} from 'firebase/ai';
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from 'firebase/app-check';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import { buildClinicSystemPrompt } from './clinicData';
import type { BookingRecord } from './db';
import type { Lang } from './i18n';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let hybridModel: GenerativeModel | null = null;

function initFirebaseServices(): void {
  if (app) return;

  // Initialize Firebase with configured web config, or safe local placeholder
  // so Firebase AI Logic's PREFER_ON_DEVICE path can still initialize Chrome's Gemini Nano locally.
  app = initializeApp(
    isFirebaseConfigured
      ? firebaseConfig
      : {
          apiKey: 'demo-local-only',
          projectId: 'demo-local-only',
          appId: '1:000000000000:web:0000000000000000',
        }
  );

  // Firebase App Check:
  // - Production: uses public reCAPTCHA v3 site key if configured, or optional browser-local debug token
  // - Local dev: reads VITE_APPCHECK_DEBUG_TOKEN from gitignored .env.local (never bundled in production builds)
  const devDebugToken = import.meta.env.DEV ? import.meta.env.VITE_APPCHECK_DEBUG_TOKEN : undefined;
  const runtimeDebugToken =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem('NABD_APPCHECK_DEBUG_TOKEN') || undefined
      : undefined;
  const debugToken = devDebugToken || runtimeDebugToken;
  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  if (isFirebaseConfigured && (recaptchaSiteKey || debugToken)) {
    if (debugToken) {
      (self as unknown as Record<string, unknown>).FIREBASE_APPCHECK_DEBUG_TOKEN =
        debugToken === 'true' ? true : debugToken;
    }

    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey || 'debug-mode-provider'),
      isTokenAutoRefreshEnabled: true,
    });
  }

  const ai = getAI(app, { backend: new GoogleAIBackend() });

  const systemPrompt = buildClinicSystemPrompt('en');

  hybridModel = getGenerativeModel(ai, {
    mode: InferenceMode.PREFER_ON_DEVICE,
    inCloudParams: {
      model: 'gemini-3.5-flash-lite',
      systemInstruction: systemPrompt,
    },
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: 'text', languages: ['en'] }],
        expectedOutputs: [{ type: 'text', languages: ['en'] }],
        initialPrompts: [
          {
            role: 'system',
            content: [{ type: 'text', value: systemPrompt }],
          },
        ],
      },
    },
  });

  if (isFirebaseConfigured) {
    db = getFirestore(app);
  }
}

export type NanoAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable';

interface GlobalLanguageModel {
  availability: (options?: Record<string, unknown>) => Promise<string>;
}

export async function checkNanoAvailability(): Promise<NanoAvailability> {
  try {
    const lm = (globalThis as unknown as { LanguageModel?: GlobalLanguageModel }).LanguageModel;
    if (!lm || typeof lm.availability !== 'function') {
      return 'unavailable';
    }
    const status = await lm.availability({
      expectedInputs: [{ type: 'text', languages: ['en'] }],
      expectedOutputs: [{ type: 'text', languages: ['en'] }],
    });
    if (status === 'available' || status === 'readily') return 'available';
    if (status === 'downloadable' || status === 'after-download') return 'downloadable';
    if (status === 'downloading') return 'downloading';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

export async function initializeOnDeviceModel(
  onProgress?: (progress: number) => void
): Promise<void> {
  initFirebaseServices();
  if (!hybridModel) throw new Error('Hybrid model not initialized');
  await hybridModel.initializeDeviceModel(onProgress);
}

export interface AskResult {
  answer: string;
  source: 'on_device' | 'in_cloud';
  latencyMs: number;
}

export async function askClinicReception(question: string, lang: Lang): Promise<AskResult> {
  initFirebaseServices();
  if (!hybridModel) throw new Error('Hybrid model not initialized');

  const prompt =
    lang === 'ar'
      ? `Answer concisely in clear Arabic based only on the clinic facts.\nPatient question: ${question}`
      : `Patient question: ${question}`;
  const started = performance.now();

  const result = await hybridModel.generateContent(prompt);
  const latencyMs = Math.round(performance.now() - started);
  const answer = result.response.text().trim();
  const source =
    result.response.inferenceSource === InferenceSource.ON_DEVICE ? 'on_device' : 'in_cloud';

  return { answer, source, latencyMs };
}

export async function uploadBookingToFirestore(booking: BookingRecord): Promise<string> {
  initFirebaseServices();
  if (!db || !isFirebaseConfigured) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }

  const docRef = await addDoc(collection(db, 'bookings'), {
    clientId: booking.clientId,
    patientName: booking.patientName,
    phone: booking.phone,
    preferredTime: booking.preferredTime,
    reason: booking.reason,
    createdAt: booking.createdAt,
    source: booking.source,
    syncedAtServer: serverTimestamp(),
  });

  return docRef.id;
}
