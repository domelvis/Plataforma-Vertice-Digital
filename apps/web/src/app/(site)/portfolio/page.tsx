import type { Metadata } from "next";
import { CaseCard } from "@/components/site/case-card";
import { PageHeader } from "@/components/site/section";
import { getCases, safe } from "@/lib/server/api";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Portfólio",
  description: "Cases de plataformas, integrações e IA com resultados mensuráveis.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage() {
  const cases = await safe(getCases(), []);
  return (
    <>
      <PageHeader eyebrow="Portfólio" title="Projetos que entregaram resultado" subtitle="Alguns dos desafios que ajudamos a resolver." />
      <section className="mx-auto grid max-w-6xl gap-5 px-6 pb-24 md:grid-cols-2 lg:grid-cols-3">
        {cases.map((c) => (
          <CaseCard key={c.id} item={c} />
        ))}
      </section>
    </>
  );
}
