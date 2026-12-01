/** Fetch do navegador: sempre via BFF (/api/proxy), nunca direto ao Django, e sem tokens em JS. */

export class ClientApiError extends Error {
  constructor(
    public status: number,
    public detail: unknown,
    message: string,
  ) {
    super(message);
  }
}

/** Extrai uma mensagem legível do formato de erro da API: {"error": {"status", "detail"}}. */
export function errorMessage(detail: unknown, fallback = "Não foi possível concluir a solicitação."): string {
  const inner = (detail as { error?: { detail?: unknown } } | null)?.error?.detail ?? detail;
  if (typeof inner === "string") return inner;
  if (inner && typeof inner === "object") {
    const first = Object.values(inner as Record<string, unknown>)[0];
    if (Array.isArray(first) && typeof first[0] === "string") return first[0];
    if (typeof first === "string") return first;
    const d = (inner as { detail?: unknown }).detail;
    if (typeof d === "string") return d;
  }
  return fallback;
}

export async function request<T>(url: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(url, {
    ...rest,
    headers: { Accept: "application/json", ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ClientApiError(res.status, body, errorMessage(body));
  return body as T;
}

/** Chamadas à API de negócio (Django) via BFF. */
export const api = <T>(path: string, init: RequestInit & { json?: unknown } = {}) =>
  request<T>(`/api/proxy/${path.replace(/^\//, "")}`, init);

/** Login/cadastro/logout: rotas do BFF que gerenciam os cookies httpOnly. */
export const authApi = <T>(action: "login" | "register" | "logout", json?: unknown) =>
  request<T>(`/api/auth/${action}`, { method: "POST", json: json ?? {} });
