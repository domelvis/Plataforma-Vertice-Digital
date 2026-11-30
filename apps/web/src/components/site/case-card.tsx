import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { CaseStudy } from "@/lib/types";

export function CaseCard({ item }: { item: CaseStudy }) {
  return (
    <Link
      href={`/portfolio/${item.slug}`}
      className="glass group relative flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan/30"
    >
      <div className="relative h-36 overflow-hidden bg-linear-to-br from-navy-800 to-navy-950" aria-hidden="true">
        <div className="grid-blocks absolute inset-0 opacity-70 [--s:40px]" />
        <div className="absolute -right-6 -top-6 size-32 rounded-3xl bg-linear-to-br from-azure to-cyan opacity-70 blur-sm transition-transform duration-500 group-hover:scale-110" />
        <p className="absolute bottom-3 left-4 font-display text-2xl font-semibold text-white/90">{item.industry}</p>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs text-white/50">{item.client_name}</p>
        <h3 className="mt-1 flex items-start justify-between gap-2 text-lg font-semibold text-white">
          {item.title}
          <ArrowUpRight className="mt-1 size-5 shrink-0 text-white/40 transition-colors group-hover:text-cyan" aria-hidden="true" />
        </h3>
        <p className="mt-2 text-sm text-white/60">{item.summary}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
          {item.technologies.slice(0, 4).map((t) => (
            <Badge key={t.id} tone="cyan">{t.name}</Badge>
          ))}
        </div>
      </div>
    </Link>
  );
}
