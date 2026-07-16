import { setAuthToken } from "./client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

function persistAuthSession(data: any) {
  if (typeof window === "undefined") return;
  if (data?.data?.access_token) setAuthToken(data.data.access_token);
  if (data?.data?.refresh_token) localStorage.setItem("refreshToken", data.data.refresh_token);
  if (data?.data?.user) localStorage.setItem("user", JSON.stringify(data.data.user));
}

async function authenticate(path: string, body: Record<string, unknown>) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Login failed");
  }

  persistAuthSession(data);
  return data;
}

export const login = ({ email, password }: { email: string; password: string }) => authenticate("/auth/login", { email, password });

export function loginWithGoogle(idToken: string, options: { role?: "renter" | "owner" | "broker"; registrationSessionId?: string | null } = {}) {
  const response = fetch(`${API_BASE_URL}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_token: idToken, role: options.role, registration_session_id: options.registrationSessionId }),
  });
  return response.then(async (result) => {
    const data = await result.json();
    if (!result.ok) throw new Error(data?.message || "Google sign-in was rejected.");
    persistAuthSession(data);
    return data;
  });
}
