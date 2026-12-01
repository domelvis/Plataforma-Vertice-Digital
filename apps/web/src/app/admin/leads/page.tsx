import { LeadsTable } from "@/components/dashboard/leads-table";
import { serverFetch } from "@/lib/server/api";
import type { Lead, Paginated } from "@/lib/types";

export const metadata = { title: "Leads" };

export default async function LeadsPage() {
  const data = await serverFetch<Paginated<Lead>>("leads/?page_size=100", { auth: true });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Leads</h1>
      <LeadsTable initial={data.results} />
    </div>
  );
}
