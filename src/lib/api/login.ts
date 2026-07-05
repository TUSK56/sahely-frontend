import { setAuthToken } from "./client";

export const login = async ({ email, password }: { email: string; password: string }) => {
  const response = await fetch("https://sahely-backend.vercel.app/api/v1/auth/login", {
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