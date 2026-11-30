import { Briefcase, FileText, Target, Users } from "lucide-react";
import { BarList, Sparkline } from "@/components/dashboard/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { serverFetch } from "@/lib/server/api";
import type { Overview } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export const metadata = { title: "Visão geral" };

const LEAD_LABELS: Record<string, string> = {
  new: "Novos", contacted: "Contatados", qualified: "Qualificados", proposal: "Proposta enviada", won: "Ganhos", lost: "Perdidos",
};
const PROJECT_LABELS: Record<string, string> = {
  planning: "Planejamento", in_progress: "Em andamento", review: "Em revisão", done: "Concluídos", on_hold: "Pausados",
};

export default async function AdminHome() {
  const data = await serverFetch<Overview>("analytics/overview/", { auth: true });
  const kpis = [
    { label: "Leads", value: data.totals.leads, icon: Users },
    { label: "Clientes", value: data.totals.customers, icon: Briefcase },
    { label: "Projetos ativos", value: data.totals.active_projects, icon: Target },
    { label: "Posts publicados", value: data.totals.published_posts, icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Visão geral</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-white/55">{label}</p>
              <p className="mt-1 font-display text-3xl font-semibold text-white">{value}</p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl bg-azure/20 text-cyan"><Icon className="size-5" aria-hidden="true" /></span>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Leads nos últimos 30 dias</CardTitle></CardHeader>
          <CardContent>
            {data.leads_last_30_days.length ? (
              <Sparkline points={data.leads_last_30_days.map((d) => d.count)} label="Leads por dia nos últimos 30 dias" />
            ) : (
              <p className="text-sm text-white/50">Sem leads no período.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Receita</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-white/55">Propostas aceitas</p>
              <p className="font-display text-2xl font-semibold text-gradient">{formatCurrency(data.revenue.accepted_proposals)}</p>
            </div>
            <div>
              <p className="text-sm text-white/55">Pipeline em aberto</p>
              <p className="font-display text-2xl font-semibold text-white">{formatCurrency(data.revenue.open_pipeline)}</p>
            </div>
            <div>
              <p className="text-sm text-white/55">Conversão de leads</p>
              <p className="font-display text-2xl font-semibold text-white">{data.conversion_rate}%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Funil de leads</CardTitle></CardHeader>
          <CardContent>
            <BarList items={Object.entries(LEAD_LABELS).map(([k, label]) => ({ label, value: data.leads_by_status[k] ?? 0 }))} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Projetos por status</CardTitle></CardHeader>
          <CardContent>
            <BarList items={Object.entries(PROJECT_LABELS).map(([k, label]) => ({ label, value: data.projects_by_status[k] ?? 0 }))} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
