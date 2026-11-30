import { serverFetch } from "@/lib/server/api";
import type { Customer, Paginated } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Clientes" };

export default async function CustomersPage() {
  const data = await serverFetch<Paginated<Customer>>("crm/customers/?page_size=100", { auth: true });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Clientes</h1>
      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-white/45">
            <tr>
              <th className="px-5 py-3 font-medium">Nome</th>
              <th className="px-5 py-3 font-medium">Empresa</th>
              <th className="px-5 py-3 font-medium">Contato</th>
              <th className="px-5 py-3 font-medium">Desde</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.results.map((c) => (
              <tr key={c.id} className="hover:bg-white/[0.03]">
                <td className="px-5 py-4 font-medium text-white">{c.name}</td>
                <td className="px-5 py-4 text-white/65">{c.company_name ?? "—"}</td>
                <td className="px-5 py-4 text-white/55">{c.email}<br /><span className="text-xs text-white/40">{c.phone}</span></td>
                <td className="px-5 py-4 text-white/50">{formatDate(c.created_at)}</td>
              </tr>
            ))}
            {data.results.length === 0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-white/45">Nenhum cliente ainda.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
