"use client";

import { Plus, Trash2, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ClientApiError } from "@/lib/client";
import type { Customer } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function CustomersTable({ initial }: { initial: Customer[] }) {
  const [customers, setCustomers] = useState(initial);
  const [creating, setCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company_name: "",
  });

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const created = await api<Customer>("crm/customers", { method: "POST", json: form });
      setCustomers((cs) => [created, ...cs]);
      setForm({ name: "", email: "", phone: "", company_name: "" });
      setCreating(false);
    } catch (err) {
      setError(err instanceof ClientApiError ? err.message : "Falha ao cadastrar o cliente.");
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(customer: Customer) {
    if (!window.confirm(`Excluir o cliente "${customer.name}"?`)) return;
    setError(null);
    const previous = customers;
    setCustomers((cs) => cs.filter((c) => c.id !== customer.id));
    try {
      await api(`crm/customers/${customer.id}`, { method: "DELETE" });
    } catch (err) {
      setCustomers(previous);
      setError(err instanceof ClientApiError ? err.message : "Falha ao excluir o cliente.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button size="sm" onClick={() => setCreating((v) => !v)}>
          {creating ? <><X /> Cancelar</> : <><Plus /> Novo cliente</>}
        </Button>
        <p className="text-sm text-white/50">{customers.length} cliente(s)</p>
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="glass space-y-4 rounded-2xl p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/75">Cadastrar cliente</h2>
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
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Salvando..." : "Salvar cliente"}
            </Button>
          </div>
        </form>
      )}

      {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-white/45">
            <tr>
              <th className="px-5 py-3 font-medium">Nome</th>
              <th className="px-5 py-3 font-medium">Empresa</th>
              <th className="px-5 py-3 font-medium">Contato</th>
              <th className="px-5 py-3 font-medium">Desde</th>
              <th className="px-5 py-3 font-medium"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-white/[0.03]">
                <td className="px-5 py-4 font-medium text-white">{c.name}</td>
                <td className="px-5 py-4 text-white/65">{c.company_name || "—"}</td>
                <td className="px-5 py-4 text-white/55">{c.email}<br /><span className="text-xs text-white/40">{c.phone}</span></td>
                <td className="px-5 py-4 text-white/50">{formatDate(c.created_at)}</td>
                <td className="px-5 py-4 text-right">
                  <Button size="sm" variant="ghost" aria-label={`Excluir ${c.name}`} onClick={() => remove(c)}>
                    <Trash2 className="text-red-400" />
                  </Button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-white/45">Nenhum cliente ainda.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
