export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/proxy";

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const ACCESS_TOKEN_KEY = "sahely_access_token";
const REFRESH_TOKEN_KEY = "refreshToken";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

// Every login/logout/forced-logout in the app funnels through these two
// functions — dispatching here (rather than at each call site) is the one
// place every identity change is guaranteed to be observed, so any
// module-level cache keyed to "whoever is currently authenticated" (e.g.
// the wishlist membership cache) can reset itself reliably.
const AUTH_CHANGED_EVENT = "sahely:auth-changed";

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

function setRefreshToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function clearRefreshToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

function isTokenExpiredError(data: unknown): boolean {
  const err = (data as { error?: { code?: string; message?: string }; message?: string })?.error;
  const code = err?.code;
  const message = (err?.message || (data as { message?: string })?.message || "").toLowerCase();

  return (
    code === "TOKEN_EXPIRED" ||
    code === "TOKEN_INVALID" ||
    code === "UNAUTHORIZED" ||
    code === "INVALID_TOKEN" ||
    message.includes("token is invalid") ||
    message.includes("token expired") ||
    message.includes("jwt expired") ||
    message.includes("invalid token")
  );
}



let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!response.ok) return null;

      const result = await response.json();
      const newAccessToken = result?.data?.access_token;
      const newRefreshToken = result?.data?.refresh_token;

      if (!newAccessToken) return null;

      setAuthToken(newAccessToken);
      if (newRefreshToken) setRefreshToken(newRefreshToken);

      return newAccessToken;
    } catch {
      return null;
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

async function performRequest<T>(
  path: string,
  rest: RequestInit,
  finalHeaders: Record<string, string>
): Promise<{ response: Response; data: unknown }> {
  const method = rest.method?.toUpperCase() ?? "GET";
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: method === "GET" ? (rest.cache ?? "no-store") : rest.cache,
    ...rest,
    headers: finalHeaders,
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  return { response, data };
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true, headers, ...rest } = options;
  const isFormData = rest.body instanceof FormData;

  const buildHeaders = (): Record<string, string> => {
    const h: Record<string, string> = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(headers as Record<string, string>),
    };
    if (auth) {
      const token = getAuthToken();
      if (token) h["Authorization"] = `Bearer ${token}`;
    }
    return h;
  };

  let { response, data } = await performRequest<T>(path, rest, buildHeaders());

  
  if (!response.ok && response.status === 401 && auth && isTokenExpiredError(data)) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      ({ response, data } = await performRequest<T>(path, rest, buildHeaders()));
    } else {
      
      clearAuthToken();
      clearRefreshToken();
    }
  }

  if (!response.ok) {
    const errorObj = (data as { error?: { message?: string; details?: unknown } })?.error;
    const baseMessage =
      (data as { message?: string })?.message ??
      errorObj?.message ??
      `Request failed (${response.status})`;

    // NestJS-style validation errors (ERR_VALIDATION) put the actual failing
    // field(s) under `error.details`, separate from the generic summary
    // message ("Validation failed") — surface both instead of just the
    // summary, or the real cause never reaches the UI/console.
    const details = errorObj?.details;
    const detailsText = Array.isArray(details)
      ? details.map((d) => (typeof d === "string" ? d : JSON.stringify(d))).join("; ")
      : details && typeof details === "object"
      ? JSON.stringify(details)
      : undefined;

    const message = detailsText ? `${baseMessage}: ${detailsText}` : baseMessage;
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}