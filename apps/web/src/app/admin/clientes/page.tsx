import { CustomersTable } from "@/components/dashboard/customers-table";
import { serverFetch } from "@/lib/server/api";
import type { Customer, Paginated } from "@/lib/types";

export const metadata = { title: "Clientes" };

export default async function CustomersPage() {
  const data = await serverFetch<Paginated<Customer>>("crm/customers/?page_size=100", { auth: true });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Clientes</h1>
      <CustomersTable initial={data.results} />
    </div>
  );
}
