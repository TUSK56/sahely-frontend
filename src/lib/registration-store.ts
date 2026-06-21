const REGISTRATION_KEY = "sahely_registration_draft";

export function saveRegistrationDraft(data: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const existing = getRegistrationDraft();
  sessionStorage.setItem(REGISTRATION_KEY, JSON.stringify({ ...existing, ...data }));
}

export function getRegistrationDraft(): Record<string, unknown> {
  if (typeof window === "undefined") return {};
  const raw = sessionStorage.getItem(REGISTRATION_KEY);
  return raw ? JSON.parse(raw) : {};
}

export function clearRegistrationDraft() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(REGISTRATION_KEY);
}

export function getSessionId(): string | null {
  const draft = getRegistrationDraft();
  return (draft.sessionId as string) ?? null;
}