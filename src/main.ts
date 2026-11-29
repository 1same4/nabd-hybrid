import { CLINIC_INFO } from './clinicData';
import {
  getPendingBookings,
  listLocalBookings,
  markBookingSynced,
  saveLocalBooking,
  type BookingRecord,
} from './db';
import {
  askClinicReception,
  checkNanoAvailability,
  initializeOnDeviceModel,
  isFirebaseConfigured,
  uploadBookingToFirestore,
  type NanoAvailability,
} from './firebase';
import { COPY, type Lang } from './i18n';

interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
  source?: 'on_device' | 'in_cloud';
  latencyMs?: number;
}

let lang: Lang = 'en';
let isOnline: boolean = navigator.onLine;
let nanoStatus: NanoAvailability = 'unavailable';
let nanoProgress: number | null = null;
let lastInferenceSource: 'idle' | 'on_device' | 'in_cloud' = 'idle';
let isAsking = false;
let isSyncing = false;
let bookingFeedback: { text: string; kind: 'ok' | 'warn' } | null = null;
const messages: ChatMessage[] = [];
let bookings: BookingRecord[] = [];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function render(): void {
  const t = COPY[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  const aiBadgeClass =
    lastInferenceSource === 'on_device'
      ? 'badge-ondevice'
      : lastInferenceSource === 'in_cloud'
        ? 'badge-cloud'
        : 'badge-idle';

  const aiBadgeText =
    lastInferenceSource === 'on_device'
      ? t.aiOnDevice
      : lastInferenceSource === 'in_cloud'
        ? t.aiCloud
        : t.aiIdle;

  const nanoBadgeClass =
    nanoStatus === 'available'
      ? 'badge-ondevice'
      : nanoStatus === 'downloadable' || nanoStatus === 'downloading'
        ? 'badge-warn'
        : 'badge-idle';

  const nanoText =
    nanoProgress !== null
      ? `${t.aiDownloading} ${Math.round(nanoProgress * 100)}%`
      : nanoStatus === 'available'
        ? t.nanoReady
        : nanoStatus === 'downloadable'
          ? t.nanoDownloadable
          : nanoStatus === 'downloading'
            ? t.aiDownloading
            : t.nanoUnavailable;

  const hoursList = lang === 'ar' ? CLINIC_INFO.hoursAr : CLINIC_INFO.hoursEn;
  const addressText = lang === 'ar' ? CLINIC_INFO.addressAr : CLINIC_INFO.addressEn;
  const prepText = lang === 'ar' ? CLINIC_INFO.preparationAr : CLINIC_INFO.preparationEn;

  const appEl = document.getElementById('app');
  if (!appEl) return;

  appEl.innerHTML = `
    <div class="page">
      <header class="topbar ${isOnline ? '' : 'is-offline'}">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
            </svg>
          </div>
          <div>
            <h1>${escapeHtml(t.appTitle)} · ${escapeHtml(t.clinicName)}</h1>
            <p class="sub">${escapeHtml(t.subtitle)}</p>
          </div>
        </div>
        <div class="topbar-controls">
          <span class="badge ${isOnline ? 'badge-online' : 'badge-offline'}" data-testid="network-badge">
            <span class="dot"></span>
            ${escapeHtml(isOnline ? t.online : t.offline)}
          </span>
          <span class="badge ${aiBadgeClass}" data-testid="ai-source-badge">
            <span class="dot"></span>
            ${escapeHtml(aiBadgeText)}
          </span>
          <button type="button" class="btn-lang" id="lang-toggle">${escapeHtml(t.langToggle)}</button>
        </div>
      </header>

      ${
        !isOnline
          ? `<div class="offline-banner" data-testid="offline-banner">
              <span class="dot"></span>
              <span>${escapeHtml(t.offlineBanner)}</span>
            </div>`
          : ''
      }

      <div class="status-strip">
        <div class="status-strip-left">
          <span class="badge ${nanoBadgeClass}" data-testid="nano-status-badge">${escapeHtml(nanoText)}</span>
          <span class="demo-pill">${escapeHtml(t.demoNotice)}</span>
        </div>
        <div>
          ${
            !isFirebaseConfigured
              ? `<strong>${escapeHtml(t.firebaseNotConfigured)}</strong>`
              : nanoStatus === 'downloadable' && nanoProgress === null
                ? `<button type="button" class="btn btn-secondary" id="prepare-nano-btn">${escapeHtml(t.prepareNanoBtn)}</button>`
                : ''
          }
        </div>
      </div>

      <main class="grid">
        <section class="card">
          <div class="card-head">
            <h2>${escapeHtml(t.askTitle)}</h2>
          </div>
          <p class="card-sub">${escapeHtml(t.askSubtitle)}</p>

          <div class="quick-prompts">
            ${t.quickPrompts
              .map(
                (q) =>
                  `<button type="button" class="chip" data-prompt="${escapeHtml(q)}">${escapeHtml(q)}</button>`
              )
              .join('')}
          </div>

          <div class="chat-log" id="chat-log">
            ${
              messages.length === 0
                ? `<div class="msg msg-ai">${escapeHtml(
                    lang === 'ar'
                      ? 'مرحباً بك في مكتب استقبال المركز الصحي النائي. اسألني عن أوقات الدوام، لقاحات الأطفال، رعاية الأمومة، فحوصات المختبر، أو العنوان.'
                      : 'Welcome to the Remote Health Center reception desk. Ask about clinic hours, childhood vaccinations, maternal care, basic lab fees, or directions.'
                  )}</div>`
                : messages
                    .map((m) => {
                      if (m.role === 'user') {
                        return `<div class="msg msg-user">${escapeHtml(m.text)}</div>`;
                      }
                      const srcLabel =
                        m.source === 'on_device'
                          ? t.aiOnDevice
                          : m.source === 'in_cloud'
                            ? t.aiCloud
                            : '';
                      const pillClass =
                        m.source === 'on_device' ? 'meta-ondevice' : 'meta-cloud';
                      return `
                        <div class="msg msg-ai">
                          <div>${escapeHtml(m.text)}</div>
                          ${
                            srcLabel
                              ? `<div class="msg-meta"><span class="meta-pill ${pillClass}">${escapeHtml(srcLabel)}</span>${
                                  m.latencyMs ? `<span>${m.latencyMs} ms</span>` : ''
                                }</div>`
                              : ''
                          }
                        </div>
                      `;
                    })
                    .join('')
            }
            ${isAsking ? `<div class="msg msg-ai">${escapeHtml(t.thinking)}</div>` : ''}
          </div>

          <form class="ask-form" id="ask-form">
            <input
              type="text"
              id="question-input"
              placeholder="${escapeHtml(t.askPlaceholder)}"
              autocomplete="off"
              ${isAsking ? 'disabled' : ''}
              required
            />
            <button type="submit" class="btn" ${isAsking ? 'disabled' : ''}>
              ${escapeHtml(isAsking ? t.thinking : t.askBtn)}
            </button>
          </form>
        </section>

        <section class="card">
          <div class="card-head">
            <h2>${escapeHtml(t.bookingTitle)}</h2>
          </div>
          <p class="card-sub">${escapeHtml(t.bookingSubtitle)}</p>

          <form class="form-grid" id="booking-form">
            <div class="field">
              <label for="patient-name">${escapeHtml(t.nameLabel)}</label>
              <input type="text" id="patient-name" placeholder="${escapeHtml(t.namePlaceholder)}" required minlength="2" maxlength="120" />
            </div>
            <div class="field">
              <label for="patient-phone">${escapeHtml(t.phoneLabel)}</label>
              <input type="tel" id="patient-phone" placeholder="${escapeHtml(t.phonePlaceholder)}" required minlength="6" maxlength="32" />
            </div>
            <div class="field">
              <label for="preferred-time">${escapeHtml(t.timeLabel)}</label>
              <input type="text" id="preferred-time" placeholder="${escapeHtml(t.timePlaceholder)}" required maxlength="80" />
            </div>
            <div class="field">
              <label for="visit-reason">${escapeHtml(t.reasonLabel)}</label>
              <textarea id="visit-reason" rows="2" placeholder="${escapeHtml(t.reasonPlaceholder)}" required minlength="2" maxlength="500"></textarea>
            </div>
            <button type="submit" class="btn btn-secondary">${escapeHtml(t.submitBooking)}</button>
          </form>

          ${
            bookingFeedback
              ? `<div class="feedback ${
                  bookingFeedback.kind === 'ok' ? 'feedback-ok' : 'feedback-warn'
                }" data-testid="booking-feedback">${escapeHtml(bookingFeedback.text)}</div>`
              : ''
          }
        </section>
      </main>

      <section class="card queue-section">
        <div class="queue-header">
          <h2>${escapeHtml(t.queueTitle)}</h2>
          <button type="button" class="btn btn-outline" id="sync-btn" ${isSyncing ? 'disabled' : ''}>
            ${escapeHtml(t.syncNow)}
          </button>
        </div>

        <div class="queue-list" id="queue-list">
          ${
            bookings.length === 0
              ? `<p class="card-sub">${escapeHtml(t.emptyQueue)}</p>`
              : bookings
                  .map(
                    (b) => `
                  <div class="queue-item" data-status="${b.syncStatus}">
                    <div>
                      <strong>${escapeHtml(b.patientName)} · ${escapeHtml(b.phone)}</strong>
                      <div class="details">
                        ${escapeHtml(b.preferredTime)} — ${escapeHtml(b.reason)}
                        ${b.firestoreId ? ` · Doc: ${escapeHtml(b.firestoreId)}` : ''}
                      </div>
                    </div>
                    <span class="badge ${b.syncStatus === 'synced' ? 'badge-online' : 'badge-warn'}">
                      ${escapeHtml(b.syncStatus === 'synced' ? t.statusSynced : t.statusPending)}
                    </span>
                  </div>
                `
                  )
                  .join('')
          }
        </div>
      </section>

      <section class="card info-section">
        <h2>${escapeHtml(t.clinicInfoTitle)}</h2>
        <div class="info-grid">
          <div class="info-box">
            <h3>${escapeHtml(t.hoursLabel)}</h3>
            <ul>
              ${hoursList.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
          </div>
          <div class="info-box">
            <h3>${escapeHtml(t.addressLabel)}</h3>
            <p>${escapeHtml(addressText)}</p>
            <p><strong>${escapeHtml(CLINIC_INFO.phone)}</strong></p>
            <p>${escapeHtml(prepText)}</p>
          </div>
          <div class="info-box">
            <h3>${escapeHtml(t.servicesLabel)}</h3>
            <ul>
              ${CLINIC_INFO.services
                .map(
                  (s) =>
                    `<li>${escapeHtml(lang === 'ar' ? s.nameAr : s.nameEn)} — ${escapeHtml(lang === 'ar' ? s.feeAr : s.feeEn)}</li>`
                )
                .join('')}
            </ul>
          </div>
        </div>
      </section>

      <footer class="footer">
        Nabd Hybrid · Built in Baghdad for Everywhere the Signal is Weak · Apache-2.0 Open Source
      </footer>
    </div>
  `;

  bindEvents();
  const log = document.getElementById('chat-log');
  if (log) log.scrollTop = log.scrollHeight;
}

function bindEvents(): void {
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    lang = lang === 'en' ? 'ar' : 'en';
    render();
  });

  document.getElementById('prepare-nano-btn')?.addEventListener('click', async () => {
    nanoStatus = 'downloading';
    nanoProgress = 0;
    render();
    try {
      await initializeOnDeviceModel((p) => {
        nanoProgress = p;
        render();
      });
      nanoProgress = null;
      nanoStatus = await checkNanoAvailability();
    } catch (err) {
      nanoProgress = null;
      nanoStatus = await checkNanoAvailability();
      messages.push({
        role: 'ai',
        text: `Could not initialize on-device model: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
    render();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.prompt || '';
      const input = document.getElementById('question-input') as HTMLInputElement | null;
      if (input) {
        input.value = q;
        input.focus();
      }
      void handleAsk(q);
    });
  });

  document.getElementById('ask-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('question-input') as HTMLInputElement | null;
    const q = input?.value.trim() || '';
    if (!q || isAsking) return;
    if (input) input.value = '';
    void handleAsk(q);
  });

  document.getElementById('booking-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    void handleBookingSubmit();
  });

  document.getElementById('sync-btn')?.addEventListener('click', () => {
    void syncPendingBookings(true);
  });
}

async function handleAsk(question: string): Promise<void> {
  isAsking = true;
  messages.push({ role: 'user', text: question });
  render();

  try {
    const result = await askClinicReception(question, lang);
    lastInferenceSource = result.source;
    messages.push({
      role: 'ai',
      text: result.answer,
      source: result.source,
      latencyMs: result.latencyMs,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    messages.push({
      role: 'ai',
      text:
        lang === 'ar'
          ? `تعذر الحصول على رد الذكاء الآن (${errMsg}). تأكد من تحميل Gemini Nano للعمل بلا نت أو عودة الاتصال.`
          : `Could not generate a response right now (${errMsg}). Ensure Gemini Nano is cached for offline use or reconnect to the internet.`,
    });
  } finally {
    isAsking = false;
    nanoStatus = await checkNanoAvailability();
    render();
  }
}

async function handleBookingSubmit(): Promise<void> {
  const t = COPY[lang];
  const nameEl = document.getElementById('patient-name') as HTMLInputElement | null;
  const phoneEl = document.getElementById('patient-phone') as HTMLInputElement | null;
  const timeEl = document.getElementById('preferred-time') as HTMLInputElement | null;
  const reasonEl = document.getElementById('visit-reason') as HTMLTextAreaElement | null;

  const patientName = nameEl?.value.trim() || '';
  const phone = phoneEl?.value.trim() || '';
  const preferredTime = timeEl?.value.trim() || '';
  const reason = reasonEl?.value.trim() || '';
  if (!patientName || !phone || !preferredTime || !reason) return;

  const record: BookingRecord = {
    clientId: crypto.randomUUID(),
    patientName,
    phone,
    preferredTime,
    reason,
    createdAt: new Date().toISOString(),
    syncStatus: 'pending',
    source: navigator.onLine ? 'online-direct' : 'offline-queue',
  };

  await saveLocalBooking(record);
  bookings = await listLocalBookings();

  if (navigator.onLine && isFirebaseConfigured) {
    try {
      const docId = await uploadBookingToFirestore(record);
      await markBookingSynced(record.clientId, docId);
      bookings = await listLocalBookings();
      bookingFeedback = { text: t.savedSyncedMsg, kind: 'ok' };
    } catch {
      bookingFeedback = { text: t.savedOfflineMsg, kind: 'warn' };
    }
  } else {
    bookingFeedback = { text: t.savedOfflineMsg, kind: 'warn' };
  }

  render();
}

async function syncPendingBookings(showNoPendingMsg = false): Promise<void> {
  if (isSyncing) return;
  const t = COPY[lang];
  if (!navigator.onLine) {
    if (showNoPendingMsg) {
      bookingFeedback = { text: t.savedOfflineMsg, kind: 'warn' };
      render();
    }
    return;
  }
  if (!isFirebaseConfigured) {
    if (showNoPendingMsg) {
      bookingFeedback = { text: t.firebaseNotConfigured, kind: 'warn' };
      render();
    }
    return;
  }

  const pending = await getPendingBookings();
  if (pending.length === 0) {
    if (showNoPendingMsg) {
      bookingFeedback = { text: t.noPendingMsg, kind: 'ok' };
      render();
    }
    return;
  }

  isSyncing = true;
  render();

  let syncedCount = 0;
  for (const item of pending) {
    try {
      const docId = await uploadBookingToFirestore(item);
      await markBookingSynced(item.clientId, docId);
      syncedCount += 1;
    } catch {
      break;
    }
  }

  bookings = await listLocalBookings();
  isSyncing = false;
  if (syncedCount > 0) {
    bookingFeedback = { text: t.syncCompleteMsg(syncedCount), kind: 'ok' };
  }
  render();
}

async function bootstrap(): Promise<void> {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  bookings = await listLocalBookings();
  nanoStatus = await checkNanoAvailability();
  render();

  window.addEventListener('online', () => {
    isOnline = true;
    render();
    void syncPendingBookings(false);
  });

  window.addEventListener('offline', () => {
    isOnline = false;
    render();
  });

  if (navigator.onLine) {
    void syncPendingBookings(false);
  }
}

void bootstrap();
