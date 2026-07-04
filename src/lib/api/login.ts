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

  const accessToken = data?.data?.access_token ?? data?.access_token ?? data?.token;
  if (typeof accessToken === "string") {
    setAuthToken(accessToken);
  }

  return data;
};