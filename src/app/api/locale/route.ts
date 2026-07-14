import { NextResponse } from "next/server";
import { defaultLocale, isAppLocale, LOCALE_COOKIE } from "@/src/i18n/config";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const locale = (body as { locale?: unknown } | null)?.locale;

  if (!isAppLocale(locale)) {
    return NextResponse.json({ message: "Unsupported locale" }, { status: 400 });
  }

  const response = NextResponse.json({ locale });
  response.cookies.set(LOCALE_COOKIE, locale ?? defaultLocale, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}