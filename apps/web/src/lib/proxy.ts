/** Lógica pura (testável) do BFF: monta a URL do Django e valida a origem. */

export class BadPathError extends Error {}

const SEGMENT_RE = /^[A-Za-z0-9_\-.]+$/;

/**
 * Converte os segmentos recebidos em `/api/v1/<...>/` no Django.
 * Rejeita segmentos suspeitos (`..`, vazios, caracteres fora da lista) — evita path traversal/SSRF.
 */
export function buildUpstreamUrl(base: string, segments: string[], search = ""): string {
  if (segments.length === 0) throw new BadPathError("caminho vazio");
  for (const s of segments) {
    if (s === "." || s === ".." || !SEGMENT_RE.test(s)) throw new BadPathError(`segmento inválido: ${s}`);
  }
  const query = search && search !== "?" ? (search.startsWith("?") ? search : `?${search}`) : "";
  return `${base.replace(/\/$/, "")}/api/v1/${segments.join("/")}/${query}`;
}

/** Defesa de CSRF para rotas com cookie: se há header Origin, ele precisa bater com o Host. */
export function isSameOrigin(origin: string | null, host: string | null): boolean {
  if (!origin) return true; // chamadas same-origin de navegador sempre enviam Origin em POST; ausência = não-navegador
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
