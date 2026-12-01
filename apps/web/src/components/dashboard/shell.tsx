"use client";

import { Bot, FolderKanban, LayoutDashboard, LogOut, ShieldAlert, Users, UserSquare2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { authApi } from "@/lib/client";
import type { User } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Visão geral", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/clientes", label: "Clientes", icon: UserSquare2 },
  { href: "/admin/projetos", label: "Projetos", icon: FolderKanban },
  { href: "/admin/assistente", label: "Assistente IA", icon: Bot },
  { href: "/admin/auditoria", label: "Auditoria", icon: ShieldAlert },
];

export const PORTAL_NAV: NavItem[] = [
  { href: "/portal", label: "Meus projetos", icon: FolderKanban },
  { href: "/portal/assistente", label: "Assistente", icon: Bot },
];

export function DashboardShell({ user, nav, children, title }: { user: User; nav: NavItem[]; title: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await authApi("logout").catch(() => undefined);
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-ink lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-line bg-navy-950/80 p-4 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <Logo />
        <p className="mb-2 mt-6 hidden px-3 text-[11px] uppercase tracking-widest text-white/35 lg:block">{title}</p>
        <nav aria-label={title} className="mt-4 flex gap-1 overflow-x-auto lg:mt-0 lg:flex-col">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === pathname || (href !== "/admin" && href !== "/portal" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm transition-colors",
                  active ? "bg-azure/20 text-white ring-1 ring-azure/40" : "text-white/55 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="size-4" aria-hidden="true" /> {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-end gap-3 border-b border-line px-6 py-3">
          <div className="text-right">
            <p className="text-sm font-medium text-white">{user.full_name || user.email}</p>
            <p className="text-xs capitalize text-white/45">{user.role}</p>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-linear-to-br from-azure to-cyan text-xs font-semibold text-ink" aria-hidden="true">
            {initials(user.full_name || user.email)}
          </span>
          <button onClick={logout} className="rounded-lg p-2 text-white/55 hover:bg-white/5 hover:text-white" aria-label="Sair">
            <LogOut className="size-4" />
          </button>
        </header>
        <main id="conteudo" className="p-6">{children}</main>
      </div>
    </div>
  );
}
