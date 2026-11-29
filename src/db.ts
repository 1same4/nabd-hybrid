export type SyncStatus = 'pending' | 'synced';

export interface BookingRecord {
  clientId: string;
  patientName: string;
  phone: string;
  preferredTime: string;
  reason: string;
  createdAt: string;
  syncStatus: SyncStatus;
  firestoreId?: string;
  syncedAt?: string;
  source: 'offline-queue' | 'online-direct';
}

const DB_NAME = 'nabd-hybrid-db';
const DB_VERSION = 1;
const STORE_NAME = 'bookings';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'clientId' });
        store.createIndex('syncStatus', 'syncStatus', { unique: false });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalBooking(booking: BookingRecord): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(booking);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listLocalBookings(): Promise<BookingRecord[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const items = (req.result as BookingRecord[]).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getPendingBookings(): Promise<BookingRecord[]> {
  const all = await listLocalBookings();
  return all.filter((b) => b.syncStatus === 'pending');
}

export async function markBookingSynced(
  clientId: string,
  firestoreId: string
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(clientId);
    getReq.onsuccess = () => {
      const existing = getReq.result as BookingRecord | undefined;
      if (!existing) {
        resolve();
        return;
      }
      existing.syncStatus = 'synced';
      existing.firestoreId = firestoreId;
      existing.syncedAt = new Date().toISOString();
      store.put(existing);
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
