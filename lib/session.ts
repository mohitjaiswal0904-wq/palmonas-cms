const key = "palmonas-cms-session";

export function readSession(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(key);
}

export function writeSession(userId: string) {
  window.localStorage.setItem(key, userId);
}

export function clearSession() {
  window.localStorage.removeItem(key);
}
