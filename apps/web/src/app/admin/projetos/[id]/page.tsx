import { notFound } from "next/navigation";
import { ProgressBar } from "@/components/dashboard/charts";
import { TaskList } from "@/components/dashboard/task-list";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, serverFetch } from "@/lib/server/api";
import type { Project } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export default async function ProjectDetail({ params }: Props) {
  const { id } = await params;
  let project: Project;
  try {
    project = await serverFetch<Project>(`projects/${id}/`, { auth: true });
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-white">{project.name}</h1>
        <StatusBadge status={project.status} label={project.status_display} />
      </div>
      <p className="text-white/60">{project.description}</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5"><p className="text-sm text-white/50">Cliente</p><p className="mt-1 text-white">{project.customer_name}</p></Card>
        <Card className="p-5"><p className="text-sm text-white/50">Entrega / orçamento</p><p className="mt-1 text-white">{formatDate(project.due_date)} · {formatCurrency(project.budget)}</p></Card>
        <Card className="p-5"><p className="text-sm text-white/50">Progresso</p><div className="mt-2"><ProgressBar value={project.progress} /></div></Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Tarefas</CardTitle></CardHeader>
        <CardContent><TaskList initial={project.tasks ?? []} editable /></CardContent>
      </Card>
    </div>
  );
}
