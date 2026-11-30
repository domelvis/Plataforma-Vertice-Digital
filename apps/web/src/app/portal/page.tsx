import { ProgressBar } from "@/components/dashboard/charts";
import { TaskList } from "@/components/dashboard/task-list";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { serverFetch } from "@/lib/server/api";
import type { Paginated, Project } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Meus projetos" };

export default async function PortalHome() {
  const data = await serverFetch<Paginated<Project>>("projects/", { auth: true });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Meus projetos</h1>
      {data.results.length === 0 && (
        <Card className="p-10 text-center text-white/55">
          Você ainda não tem projetos vinculados à sua conta. Fale com o nosso time para liberar o acesso.
        </Card>
      )}
      {data.results.map((p) => (
        <Card key={p.id}>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-xl">{p.name}</CardTitle>
              <StatusBadge status={p.status} label={p.status_display} />
            </div>
            <p className="text-sm text-white/55">{p.description} · entrega prevista {formatDate(p.due_date)}</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <ProgressBar value={p.progress} />
            <TaskList initial={p.tasks ?? []} editable={false} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
