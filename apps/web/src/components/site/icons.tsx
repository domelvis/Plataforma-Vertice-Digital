import { BarChart3, Cloud, Cpu, Plug, Smartphone, Sparkles, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  cpu: Cpu,
  smartphone: Smartphone,
  plug: Plug,
  sparkles: Sparkles,
  "bar-chart-3": BarChart3,
  cloud: Cloud,
};

/** Mapeia o nome de ícone vindo da API para um componente (com fallback seguro). */
export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Cpu;
  return <Icon className={className} aria-hidden="true" />;
}
