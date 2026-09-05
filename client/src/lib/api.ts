// Velvet Marquee style reminder: keep operational copy calm, precise, and tactile.
// Isko change karein:
export const API_BASE_URL = "https://showpass-backend-4x8p.onrender.com/api/shows";

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export function valueOf<T = unknown>(object: any, keys: string[], fallback?: T): T {
  for (const key of keys) {
    if (object?.[key] !== undefined && object?.[key] !== null) return object[key] as T;
  }
  return fallback as T;
}

export function money(value: unknown) {
  const number = Number(value || 0);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(number);
}

export function formatTime(value: unknown) {
  if (!value) return "Time TBA";
  const raw = String(value);
  if (/am|pm/i.test(raw)) return raw;
  const date = new Date(`1970-01-01T${raw}`);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
