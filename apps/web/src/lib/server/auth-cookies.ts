import "server-only";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

export const ACCESS_COOKIE = "vd_access";
export const REFRESH_COOKIE = "vd_refresh";

export const API_URL = process.env.API_INTERNAL_URL ?? "http://localhost:8000";

const base = {
  httpOnly: true, // JS do navegador nunca lê o token (mitiga roubo via XSS)
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
  path: "/",
};

export function setAuthCookies(res: NextResponse, access: string, refresh?: string): void {
  res.cookies.set(ACCESS_COOKIE, access, { ...base, maxAge: 60 * 30 });
  if (refresh) res.cookies.set(REFRESH_COOKIE, refresh, { ...base, maxAge: 60 * 60 * 24 * 7 });
}

export function clearAuthCookies(res: NextResponse): void {
  res.cookies.set(ACCESS_COOKIE, "", { ...base, maxAge: 0 });
  res.cookies.set(REFRESH_COOKIE, "", { ...base, maxAge: 0 });
}

export async function readTokens(): Promise<{ access?: string; refresh?: string }> {
  const jar = await cookies();
  return { access: jar.get(ACCESS_COOKIE)?.value, refresh: jar.get(REFRESH_COOKIE)?.value };
}
