import { NextResponse, type NextRequest } from "next/server";
import { BadPathError, buildUpstreamUrl, isSameOrigin } from "@/lib/proxy";
import { API_URL, readTokens, setAuthCookies } from "@/lib/server/auth-cookies";

type Ctx = { params: Promise<{ path: string[] }> };

async function forward(url: string, req: NextRequest, body: string | undefined, access?: string): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const contentType = req.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;
  if (access) headers.Authorization = `Bearer ${access}`;
  return fetch(url, { method: req.method, headers, body, cache: "no-store" });
}

async function refreshAccess(refresh: string): Promise<{ access: string; refresh?: string } | null> {
  const res = await fetch(`${API_URL}/api/v1/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
    cache: "no-store",
  });
  return res.ok ? await res.json() : null;
}

async function handle(req: NextRequest, { params }: Ctx): Promise<NextResponse> {
  if (req.method !== "GET" && !isSameOrigin(req.headers.get("origin"), req.headers.get("host"))) {
    return NextResponse.json({ error: { status: 403, detail: "Origem não permitida." } }, { status: 403 });
  }

  let url: string;
  try {
    url = buildUpstreamUrl(API_URL, (await params).path, req.nextUrl.search);
  } catch (e) {
    if (e instanceof BadPathError) return NextResponse.json({ error: { status: 400, detail: "Caminho inválido." } }, { status: 400 });
    throw e;
  }

  const body = req.method === "GET" || req.method === "HEAD" ? undefined : await req.text();
  const { access, refresh } = await readTokens();

  let upstreamRes: Response;
  let renewed: { access: string; refresh?: string } | null = null;
  try {
    upstreamRes = await forward(url, req, body, access);
    // Access token expirado: tenta renovar uma única vez com o refresh token.
    if (upstreamRes.status === 401 && refresh) {
      renewed = await refreshAccess(refresh);
      if (renewed) upstreamRes = await forward(url, req, body, renewed.access);
    }
  } catch {
    return NextResponse.json({ error: { status: 502, detail: "API indisponível." } }, { status: 502 });
  }

  const text = upstreamRes.status === 204 ? null : await upstreamRes.text();
  const out = new NextResponse(text, {
    status: upstreamRes.status,
    headers: { "Content-Type": upstreamRes.headers.get("content-type") ?? "application/json" },
  });
  if (renewed) setAuthCookies(out, renewed.access, renewed.refresh);
  return out;
}

export { handle as GET, handle as POST, handle as PATCH, handle as PUT, handle as DELETE };
