import type { Metadata } from "next";
import { ADMIN_NAV, DashboardShell } from "@/components/dashboard/shell";
import { requireStaff } from "@/lib/server/session";

export const metadata: Metadata = { title: { default: "Painel", template: "%s · Painel" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff(); // cliente é redirecionado para /portal; anônimo para /login
  return (
    <DashboardShell user={user} nav={ADMIN_NAV} title="Painel administrativo">
      {children}
    </DashboardShell>
  );
}
