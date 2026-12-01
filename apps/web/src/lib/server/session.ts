import "server-only";
import { redirect } from "next/navigation";
import type { User } from "../types";
import { API_URL, readTokens } from "./auth-cookies";

/** Usuário logado (ou null). Valida o token no Django a cada request — fonte única da verdade. */
export async function getSession(): Promise<User | null> {
  const { access } = await readTokens();
  if (!access) return null;
  try {
    const res = await fetch(`${API_URL}/api/v1/auth/me/`, {
      headers: { Authorization: `Bearer ${access}` },
      cache: "no-store",
    });
    return res.ok ? ((await res.json()) as User) : null;
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<User> {
  const user = await getSession();
  if (!user) redirect("/login");
  return user;
}

export async function requireStaff(): Promise<User> {
  const user = await requireUser();
  if (user.role === "client") redirect("/portal");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role === "client") redirect("/portal");
  if (user.role !== "admin") redirect("/admin");
  return user;
}
