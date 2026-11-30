import { NextResponse, type NextRequest } from "next/server";
import { isSameOrigin } from "@/lib/proxy";
import { API_URL, clearAuthCookies, setAuthCookies } from "@/lib/server/auth-cookies";

type Ctx = { params: Promise<{ action: string }> };

async function upstream(path: string, body: unknown): Promise<Response> {
  return fetch(`${API_URL}/api/v1/auth/${path}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
}

async function login(email: string, password: string): Promise<NextResponse> {
  const res = await upstream("login", { email, password });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const status = res.status === 429 ? 429 : 401;
    return NextResponse.json({ error: { status, detail: status === 429 ? "Muitas tentativas. Aguarde." : "E-mail ou senha inválidos." } }, { status });
  }
  const out = NextResponse.json({ user: data.user });
  setAuthCookies(out, data.access, data.refresh);
  return out;
}

export async function POST(req: NextRequest, { params }: Ctx) {
  if (!isSameOrigin(req.headers.get("origin"), req.headers.get("host"))) {
    return NextResponse.json({ error: { status: 403, detail: "Origem não permitida." } }, { status: 403 });
  }
  const { action } = await params;

  if (action === "logout") {
    const out = NextResponse.json({ ok: true });
    clearAuthCookies(out);
    return out;
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: { status: 400, detail: "JSON inválido." } }, { status: 400 });
  }

  if (action === "login") {
    return login(String(body.email ?? ""), String(body.password ?? ""));
  }

  if (action === "register") {
    const { email, password, full_name } = body as Record<string, string>;
    const res = await upstream("register", { email, password, full_name });
    if (!res.ok) {
      return NextResponse.json(await res.json().catch(() => ({ error: { status: res.status, detail: "Erro no cadastro." } })), {
        status: res.status,
      });
    }
    return login(email ?? "", password ?? ""); // já entra logado após cadastrar
  }

  return NextResponse.json({ error: { status: 404, detail: "Ação desconhecida." } }, { status: 404 });
}
