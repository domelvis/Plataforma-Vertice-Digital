"use client";

import { Plus, Trash2, UserCheck, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { api, ClientApiError } from "@/lib/client";
import type { Lead, LeadStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "Novo", contacted: "Contatado", qualified: "Qualificado", proposal: "Proposta enviada", won: "Ganho", lost: "Perdido",
};

function scoreTone(score: number) {
  return score >= 70 ? "green" : score >= 40 ? "amber" : "neutral";
}

export function LeadsTable({ initial }: { initial: Lead[] }) {
  const [leads, setLeads] = useState(initial);
  const [filter, setFilter] = useState<LeadStatus | "all">("all");
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company_name: "",
    source: "manual",
    message: "",
  });

  const visible = filter === "all" ? leads : leads.filter((l) => l.status === filter);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const created = await api<Lead>("leads", { method: "POST", json: form });
      setLeads((ls) => [created, ...ls]);
      setForm({ name: "", email: "", phone: "", company_name: "", source: "manual", message: "" });
      setCreating(false);
    } catch (err) {
      setError(err instanceof ClientApiError ? err.message : "Falha ao criar o lead.");
    } finally {
      setSubmitting(false);
    }
  }

  async function changeStatus(lead: Lead, status: LeadStatus) {
    setError(null);
    const previous = leads;
    setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, status, status_display: STATUS_LABEL[status] } : l)));
    try {
      await api(`leads/${lead.id}`, { method: "PATCH", json: { status } });
    } catch (e) {
      setLeads(previous);
      setError(e instanceof ClientApiError ? e.message : "Falha ao atualizar o status.");
    }
  }

  async function convert(lead: Lead) {
    setError(null);
    try {
      await api(`leads/${lead.id}/convert`, { method: "POST" });
      setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, status: "won", status_display: "Ganho" } : l)));
    } catch (e) {
      setError(e instanceof ClientApiError ? e.message : "Falha ao converter.");
    }
  }

  async function remove(lead: Lead) {
    if (!window.confirm(`Excluir o lead "${lead.name}"?`)) return;
    setError(null);
    const previous = leads;
    setLeads((ls) => ls.filter((l) => l.id !== lead.id));
    try {
      await api(`leads/${lead.id}`, { method: "DELETE" });
    } catch (e) {
      setLeads(previous);
      setError(e instanceof ClientApiError ? e.message : "Falha ao excluir o lead.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-56">
            <label htmlFor="filtro" className="sr-only">Filtrar por status</label>
            <Select id="filtro" value={filter} onChange={(e) => setFilter(e.target.value as LeadStatus | "all")}>
              <option value="all">Todos os status</option>
              {Object.entries(STATUS_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
          </div>
          <Button size="sm" onClick={() => setCreating((v) => !v)}>
            {creating ? <><X /> Cancelar</> : <><Plus /> Novo lead</>}
          </Button>
        </div>
        <p className="text-sm text-white/50">{visible.length} lead(s)</p>
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="glass space-y-4 rounded-2xl p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/75">Cadastrar lead</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              required
              placeholder="Nome completo *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              required
              type="email"
              placeholder="E-mail *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              placeholder="Telefone / WhatsApp"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              placeholder="Empresa"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
          </div>
          <Textarea
            rows={2}
            placeholder="Contexto ou necessidade do contato"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Salvando..." : "Salvar lead"}
            </Button>
          </div>
        </form>
      )}

      {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-white/45">
            <tr>
              <th className="px-5 py-3 font-medium">Contato</th>
              <th className="px-5 py-3 font-medium">Mensagem</th>
              <th className="px-5 py-3 font-medium">Score</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Criado</th>
              <th className="px-5 py-3 font-medium"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((l) => (
              <tr key={l.id} className="align-top hover:bg-white/[0.03]">
                <td className="px-5 py-4">
                  <p className="font-medium text-white">{l.name}</p>
                  <p className="text-white/55">{l.email}</p>
                  {l.company_name && <p className="text-xs text-white/40">{l.company_name}</p>}
                </td>
                <td className="max-w-xs px-5 py-4 text-white/60"><p className="line-clamp-3">{l.message || "—"}</p></td>
                <td className="px-5 py-4"><Badge tone={scoreTone(l.score)}>{l.score}</Badge></td>
                <td className="px-5 py-4">
                  <Select aria-label={`Status de ${l.name}`} className="h-9 w-44" value={l.status} onChange={(e) => changeStatus(l, e.target.value as LeadStatus)}>
                    {Object.entries(STATUS_LABEL).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </Select>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-white/50">{formatDate(l.created_at)}</td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" disabled={l.status === "won"} onClick={() => convert(l)}>
                      <UserCheck /> Converter
                    </Button>
                    <Button size="sm" variant="ghost" aria-label={`Excluir ${l.name}`} onClick={() => remove(l)}>
                      <Trash2 className="text-red-400" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-white/45">Nenhum lead neste filtro.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
