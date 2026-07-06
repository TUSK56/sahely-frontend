import { apiFetch, getRefreshToken, clearAuthToken, clearRefreshToken } from "@/src/lib/api/client";

export async function logoutUser(): Promise<void> {
  const refreshToken = getRefreshToken();

  try {
    await apiFetch("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken || "" }),
    });
  } catch {
   
  } finally {
    clearAuthToken();
    clearRefreshToken();
  }
}