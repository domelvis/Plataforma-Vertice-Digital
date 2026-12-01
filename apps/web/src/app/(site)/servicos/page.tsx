import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/section";
import { ServiceCard } from "@/components/site/service-card";
import { getServiceCategories, getServices, safe } from "@/lib/server/api";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Serviços",
  description: "Plataformas web, aplicativos, integrações, IA generativa, dados e cloud/DevOps.",
  alternates: { canonical: "/servicos" },
};

type Props = { searchParams: Promise<{ categoria?: string }> };

export default async function ServicosPage({ searchParams }: Props) {
  const [{ categoria }, services, categories] = await Promise.all([
    searchParams,
    safe(getServices(), []),
    safe(getServiceCategories(), []),
  ]);
  const filtered = categoria
    ? services.filter((service) => {
        const category = categories.find((item) => item.slug === categoria);
        return category ? service.category_name === category.name : true;
      })
    : services;
  return (
    <>
      <PageHeader eyebrow="Serviços" title="Engenharia, dados e IA sob medida" subtitle="Cada solução nasce da necessidade do seu negócio." />
      <nav className="mx-auto mb-8 flex max-w-6xl flex-wrap gap-2 px-6" aria-label="Filtrar serviços por categoria">
        <Link
          href="/servicos"
          className={cn(
            "rounded-full border px-4 py-2 text-sm transition-colors",
            !categoria ? "border-cyan/50 bg-cyan/10 text-cyan" : "border-line text-white/60 hover:text-white",
          )}
        >
          Todos
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/servicos?categoria=${category.slug}`}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition-colors",
              categoria === category.slug
                ? "border-cyan/50 bg-cyan/10 text-cyan"
                : "border-line text-white/60 hover:text-white",
            )}
          >
            {category.name}
          </Link>
        ))}
      </nav>
      <section className="mx-auto grid max-w-6xl gap-5 px-6 pb-24 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
        {filtered.length === 0 && <p className="col-span-full text-center text-white/50">Nenhum serviço disponível nesta categoria.</p>}
      </section>
    </>
  );
}
