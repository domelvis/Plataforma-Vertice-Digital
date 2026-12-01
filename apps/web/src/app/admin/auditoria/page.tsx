import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { serverFetch } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/session";
import type { Paginated } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Auditoria" };

interface AuditLogItem {
  id: string;
  created_at: string;
  actor_email: string;
  method: string;
  path: string;
  status_code: number;
  ip_address: string | null;
  user_agent: string;
  payload_summary: Record<string, unknown>;
}

export default async function AuditPage() {
  await requireAdmin();
  const data = await serverFetch<Paginated<AuditLogItem>>("analytics/audit-logs/?page_size=50", { auth: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Auditoria e requisições</h1>
        <p className="mt-1 text-sm text-white/55">
          Registro de alterações e requisições mutáveis (POST, PUT, PATCH, DELETE) na API.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Últimos eventos ({data.count ?? data.results.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-white/45">
              <tr>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Usuário</th>
                <th className="px-4 py-3 font-medium">Método</th>
                <th className="px-4 py-3 font-medium">Rota</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.results.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.03]">
                  <td className="whitespace-nowrap px-4 py-3 text-white/55">{formatDate(item.created_at)}</td>
                  <td className="px-4 py-3 text-white">{item.actor_email || "anônimo"}</td>
                  <td className="px-4 py-3 font-mono text-xs text-cyan">{item.method}</td>
                  <td className="px-4 py-3 font-mono text-xs text-white/75">{item.path}</td>
                  <td className="px-4 py-3 font-mono text-xs text-white/80">{item.status_code}</td>
                  <td className="px-4 py-3 font-mono text-xs text-white/50">{item.ip_address || "—"}</td>
                </tr>
              ))}
              {data.results.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-white/45">
                    Nenhum registro de auditoria encontrado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
