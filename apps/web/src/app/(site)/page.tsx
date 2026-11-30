import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CaseCard } from "@/components/site/case-card";
import { Hero } from "@/components/site/hero";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section";
import { ServiceCard } from "@/components/site/service-card";
import { Button } from "@/components/ui/button";
import { getCases, getServices, safe } from "@/lib/server/api";

export const dynamic = "force-dynamic";

const STATS = [
  { value: "40+", label: "projetos entregues" },
  { value: "98%", label: "clientes que renovam" },
  { value: "6–12", label: "semanas para um MVP" },
  { value: "24/7", label: "monitoramento em produção" },
];

const PILLARS = [
  { title: "Descoberta antes do código", text: "Entendemos o problema de negócio, os riscos e os requisitos antes de escolher uma tecnologia." },
  { title: "Arquitetura enxuta", text: "Monólito modular primeiro; microsserviços só quando há razão operacional. Sem complexidade desnecessária." },
  { title: "Segurança e testes por padrão", text: "Autorização por papéis, validação nas bordas, CI/CD e testes automatizados desde a primeira sprint." },
];

export default async function HomePage() {
  const [services, cases] = await Promise.all([safe(getServices(), []), safe(getCases(), [])]);

  return (
    <>
      <Hero />

      <section className="border-y border-line bg-navy-950/60">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-4xl font-semibold text-gradient">{s.value}</dd>
              <p className="mt-1 text-sm text-white/55" aria-hidden="true">{s.label}</p>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24" aria-labelledby="servicos">
        <SectionHeading
          eyebrow="O que fazemos"
          title="Soluções de ponta a ponta para o seu produto digital"
          subtitle="Do desenho da arquitetura ao deploy contínuo."
        />
        <div id="servicos" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((s, i) => (
            <Reveal key={s.id} delay={i * 0.06}>
              <ServiceCard service={s} />
            </Reveal>
          ))}
        </div>
        {services.length === 0 && <p className="text-center text-white/50">Serviços indisponíveis no momento.</p>}
      </section>

      <section className="bg-navy-950/50 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading eyebrow="Como trabalhamos" title="Engenharia séria, entrega incremental" />
          <div className="grid gap-5 md:grid-cols-3">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.08}>
                <div className="glass h-full rounded-2xl p-7">
                  <span className="font-display text-sm text-cyan">0{i + 1}</span>
                  <h3 className="mt-3 text-xl font-semibold text-white">{p.title}</h3>
                  <p className="mt-2 text-sm text-white/60">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24" aria-labelledby="cases">
        <SectionHeading eyebrow="Portfólio" title="Resultados que aparecem nos números" />
        <div id="cases" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cases.slice(0, 3).map((c, i) => (
            <Reveal key={c.id} delay={i * 0.08}>
              <CaseCard item={c} />
            </Reveal>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button asChild variant="outline">
            <Link href="/portfolio">
              Ver todos os cases <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <section className="px-6 pb-24">
        <Reveal>
          <div className="glow-ring relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-linear-to-br from-navy-800 via-navy-900 to-ink p-10 text-center sm:p-16">
            <div aria-hidden="true" className="absolute -right-10 -top-10 size-64 rounded-full bg-cyan/20 blur-[90px]" />
            <h2 className="relative text-balance text-3xl font-semibold text-white sm:text-4xl">
              Vamos transformar sua ideia em um produto?
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-white/65">
              Conte o desafio e receba uma proposta com escopo, prazo e investimento.
            </p>
            <Button asChild variant="cyan" size="lg" className="relative mt-8">
              <Link href="/contato">Falar com um especialista</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
