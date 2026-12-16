const KEY = 'bm_device_id';
const LAST = 'bm_last_appt';

export function getDeviceId() {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export function cacheAppointment(appt: unknown) {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(LAST, JSON.stringify(appt));
}

export function readCachedAppointment() {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(LAST);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
