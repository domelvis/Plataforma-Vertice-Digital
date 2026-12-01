import { Check } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import type { Service } from "@/lib/types";
import { ServiceIcon } from "./icons";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Card className="group h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan/30">
      <span className="grid size-12 place-items-center rounded-xl bg-linear-to-br from-azure/30 to-cyan/20 text-cyan ring-1 ring-white/10">
        <ServiceIcon name={service.icon} className="size-6" />
      </span>
      <p className="mt-5 text-xs uppercase tracking-widest text-cyan/80">{service.category_name}</p>
      <h3 className="mt-1 text-xl font-semibold text-white">{service.name}</h3>
      <p className="mt-2 text-sm text-white/60">{service.summary}</p>
      <ul className="mt-4 space-y-1.5 text-sm text-white/70">
        {service.features.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <Check className="size-4 text-cyan" aria-hidden="true" /> {f}
          </li>
        ))}
      </ul>
      <Link
        href={`/servicos/${service.slug}`}
        className="mt-6 inline-flex text-sm font-medium text-cyan transition-colors hover:text-cyan-300"
        aria-label={`Ver detalhes de ${service.name}`}
      >
        Ver detalhes
      </Link>
    </Card>
  );
}
