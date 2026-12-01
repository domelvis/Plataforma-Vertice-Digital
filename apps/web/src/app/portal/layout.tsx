import type { Metadata } from "next";
import { DashboardShell, PORTAL_NAV } from "@/components/dashboard/shell";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: { default: "Portal do cliente", template: "%s · Portal" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <DashboardShell user={user} nav={PORTAL_NAV} title="Portal do cliente">
      {children}
    </DashboardShell>
  );
}
