"use client";

import Link from "next/link";
import { Plus, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { ProgressBar } from "@/components/dashboard/charts";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { api, ClientApiError } from "@/lib/client";
import type { Customer, Project, ProjectStatus } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  planning: "Planejamento",
  in_progress: "Em andamento",
  review: "Em revisão",
  done: "Concluído",
  on_hold: "Pausado",
};

export function ProjectsBoard({
  initial,
  customers,
}: {
  initial: Project[];
  customers: Customer[];
}) {
  const [projects, setProjects] = useState(initial);
  const [creating, setCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    customer: customers[0]?.id ?? "",
    name: "",
    description: "",
    status: "planning" as ProjectStatus,
    due_date: "",
    budget: "",
  });

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.customer) {
      setError("Cadastre ou selecione um cliente antes de criar o projeto.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        customer: form.customer,
        name: form.name,
        description: form.description,
        status: form.status,
        due_date: form.due_date || null,
        budget: form.budget || null,
      };
      const created = await api<Project>("projects", { method: "POST", json: payload });
      setProjects((ps) => [created, ...ps]);
      setForm({
        customer: customers[0]?.id ?? "",
        name: "",
        description: "",
        status: "planning",
        due_date: "",
        budget: "",
      });
      setCreating(false);
    } catch (err) {
      setError(err instanceof ClientApiError ? err.message : "Falha ao criar o projeto.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button size="sm" onClick={() => setCreating((v) => !v)}>
          {creating ? <><X /> Cancelar</> : <><Plus /> Novo projeto</>}
        </Button>
        <p className="text-sm text-white/50">{projects.length} projeto(s)</p>
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="glass space-y-4 rounded-2xl p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/75">Cadastrar projeto</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              required
              aria-label="Cliente"
              value={form.customer}
              onChange={(e) => setForm({ ...form, customer: e.target.value })}
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Input
              required
              placeholder="Nome do projeto *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Select
              aria-label="Status do projeto"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
            >
              {Object.entries(PROJECT_STATUS_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
            <Input
              type="date"
              aria-label="Data de entrega"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Textarea
                rows={2}
                placeholder="Escopo e objetivos do projeto"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="Orçamento (ex.: 15000.00)"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Salvando..." : "Salvar projeto"}
            </Button>
          </div>
        </form>
      )}

      {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => (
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
        {projects.length === 0 && (
          <Card className="p-8 text-center text-sm text-white/45 md:col-span-2 xl:col-span-3">
            Nenhum projeto cadastrado ainda.
          </Card>
        )}
      </div>
    </div>
  );
}
