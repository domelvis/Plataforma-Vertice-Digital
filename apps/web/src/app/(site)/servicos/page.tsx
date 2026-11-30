import type { Metadata } from "next";
import { PageHeader } from "@/components/site/section";
import { ServiceCard } from "@/components/site/service-card";
import { getServices, safe } from "@/lib/server/api";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Serviços",
  description: "Plataformas web, aplicativos, integrações, IA generativa, dados e cloud/DevOps.",
  alternates: { canonical: "/servicos" },
};

export default async function ServicosPage() {
  const services = await safe(getServices(), []);
  return (
    <>
      <PageHeader eyebrow="Serviços" title="Engenharia, dados e IA sob medida" subtitle="Cada solução nasce da necessidade do seu negócio." />
      <section className="mx-auto grid max-w-6xl gap-5 px-6 pb-24 md:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
        {services.length === 0 && <p className="col-span-full text-center text-white/50">Nenhum serviço disponível.</p>}
      </section>
    </>
  );
}
