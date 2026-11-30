import Link from "next/link";
import { ProgressBar } from "@/components/dashboard/charts";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { serverFetch } from "@/lib/server/api";
import type { Paginated, Project } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

export const metadata = { title: "Projetos" };

export default async function ProjectsPage() {
  const data = await serverFetch<Paginated<Project>>("projects/?page_size=100", { auth: true });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Projetos</h1>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.results.map((p) => (
          <Link key={p.id} href={`/admin/projetos/${p.id}`} className="group">
            <Card className="h-full p-6 transition-all group-hover:-translate-y-0.5 group-hover:border-cyan/30">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-semibold text-white">{p.name}</h2>
                <StatusBadge status={p.status} label={p.status_display} />
              </div>
              <p className="mt-1 text-sm text-white/55">{p.customer_name}</p>
              <div className="mt-5"><ProgressBar value={p.progress} /></div>
              <dl className="mt-4 flex justify-between text-xs text-white/50">
                <div><dt className="sr-only">Entrega</dt>Entrega: {formatDate(p.due_date)}</div>
                <div><dt className="sr-only">Orçamento</dt>{formatCurrency(p.budget)}</div>
              </dl>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
