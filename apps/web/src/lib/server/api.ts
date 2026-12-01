import "server-only";
import type { CaseStudy, Paginated, Post, Service, ServiceCategory } from "../types";
import { API_URL, readTokens } from "./auth-cookies";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Fetch server-side ao Django. `auth: true` anexa o JWT do cookie httpOnly. */
export async function serverFetch<T>(path: string, opts: { auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.auth) {
    const { access } = await readTokens();
    if (!access) throw new ApiError(401, "não autenticado");
    headers.Authorization = `Bearer ${access}`;
  }
  const res = await fetch(`${API_URL}/api/v1/${path}`, { headers, cache: "no-store" });
  if (!res.ok) throw new ApiError(res.status, `API ${res.status} em ${path}`);
  return (await res.json()) as T;
}

export const getServices = () => serverFetch<Service[]>("services/");
export const getService = (slug: string) => serverFetch<Service>(`services/${slug}/`);
export const getServiceCategories = () => serverFetch<ServiceCategory[]>("services/categories/");
export const getCases = async () => (await serverFetch<Paginated<CaseStudy>>("portfolio/cases/")).results;
export const getCase = (slug: string) => serverFetch<CaseStudy>(`portfolio/cases/${slug}/`);
export const getPosts = async () => (await serverFetch<Paginated<Post>>("blog/posts/")).results;
export const getPost = (slug: string) => serverFetch<Post>(`blog/posts/${slug}/`);

/** Para páginas que devem degradar com elegância se a API estiver fora do ar. */
export async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch {
    return fallback;
  }
}
