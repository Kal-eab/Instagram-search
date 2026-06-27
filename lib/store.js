"use client";

// ------------------------------------------------------------------
// localStorage-backed store for OutreachHQ.
// Everything is local-only — no backend database, no network sync.
// ------------------------------------------------------------------

const TRACKER_KEY = "outreachhq_tracker";
const FAVORITES_KEY = "outreachhq_favorites";

// Lightweight pub/sub so the dashboard + tracker stay in sync across tabs.
const listeners = new Set();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  listeners.forEach((l) => {
    try {
      l();
    } catch (e) {
      /* ignore listener errors */
    }
  });
  // Also notify other browser tabs/windows.
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("outreachhq:change"));
  }
}

function read(key) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function write(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    emit();
  } catch (e) {
    /* storage full or blocked — fail silently */
  }
}

// ---------------------------- Tracker ----------------------------

export function getTracker() {
  return read(TRACKER_KEY);
}

const STATUS_DEFAULT = "Not Contacted";

// Add a lead. Returns { added: boolean, reason?: string }.
// De-dupes on name + (phone or instagram handle).
export function addToTracker(entry) {
  const list = getTracker();
  const norm = (s) => (s || "").toString().trim().toLowerCase();

  const isDuplicate = list.some((e) => {
    if (norm(e.name) !== norm(entry.name)) return false;
    const samePhone = entry.phone && norm(e.phone) === norm(entry.phone);
    const sameHandle = entry.instagram && norm(e.instagram) === norm(entry.instagram);
    // If neither identifier is present, treat same-name as duplicate.
    if (!entry.phone && !entry.instagram) return true;
    return samePhone || sameHandle;
  });

  if (isDuplicate) {
    return { added: false, reason: "Already in tracker" };
  }

  const record = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: entry.name || "Unknown",
    phone: entry.phone || "",
    instagram: entry.instagram || "",
    source: entry.source || "AI Discovery", // "Google" | "AI Discovery"
    confidence: entry.confidence || "—", // High | Medium | Low | —
    platform: entry.platform || "Instagram", // Instagram | WhatsApp | Both
    status: entry.status || STATUS_DEFAULT,
    notes: entry.notes || "",
    dateAdded: new Date().toISOString(),
    followUpDate: entry.followUpDate || "",
    area: entry.area || "",
  };

  write(TRACKER_KEY, [record, ...list]);
  return { added: true };
}

export function updateTracker(id, patch) {
  const list = getTracker().map((e) => (e.id === id ? { ...e, ...patch } : e));
  write(TRACKER_KEY, list);
}

export function removeFromTracker(id) {
  write(
    TRACKER_KEY,
    getTracker().filter((e) => e.id !== id)
  );
}

// ---------------------------- Favorites ----------------------------

export function getFavorites() {
  return read(FAVORITES_KEY);
}

export function addFavorite(message) {
  const list = getFavorites();
  const record = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    ...message,
    savedAt: new Date().toISOString(),
  };
  write(FAVORITES_KEY, [record, ...list]);
  return record;
}

export function removeFavorite(id) {
  write(
    FAVORITES_KEY,
    getFavorites().filter((e) => e.id !== id)
  );
}

// ---------------------------- Constants ----------------------------

export const STATUSES = [
  "Not Contacted",
  "DM Sent",
  "Replied",
  "Call Scheduled",
  "Closed Won",
  "Closed Lost",
];

export const STATUS_STYLES = {
  "Not Contacted": "bg-neutral-700/40 text-neutral-300 border-neutral-600",
  "DM Sent": "bg-yellow-500/15 text-yellow-300 border-yellow-500/40",
  Replied: "bg-blue-500/15 text-blue-300 border-blue-500/40",
  "Call Scheduled": "bg-orange-500/15 text-orange-300 border-orange-500/40",
  "Closed Won": "bg-lime/15 text-lime border-lime/40",
  "Closed Lost": "bg-red-500/15 text-red-300 border-red-500/40",
};

export const MONTHLY_VALUE_PER_CLIENT = 120;
