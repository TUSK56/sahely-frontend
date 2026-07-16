import { setAuthToken } from "./client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/proxy";

export const login = async ({ email, password }: { email: string; password: string }) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Login failed");
  }

  if (typeof window !== "undefined") {
    if (data?.data?.access_token) {
      setAuthToken(data.data.access_token);
    }
    if (data?.data?.refresh_token) {
      localStorage.setItem("refreshToken", data.data.refresh_token);
    }
    if (data?.data?.user) {
      localStorage.setItem("user", JSON.stringify(data.data.user));
    }
  }

  return data;
};