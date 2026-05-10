// Utility to persist guest session IDs in localStorage
const GUEST_KEY = "aibys_guest_sessions";

export function getGuestSessionIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(GUEST_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addGuestSessionId(id: string) {
  const ids = getGuestSessionIds();
  if (!ids.includes(id)) {
    localStorage.setItem(GUEST_KEY, JSON.stringify([id, ...ids]));
  }
}

export function removeGuestSessionId(id: string) {
  const ids = getGuestSessionIds().filter((i) => i !== id);
  localStorage.setItem(GUEST_KEY, JSON.stringify(ids));
}