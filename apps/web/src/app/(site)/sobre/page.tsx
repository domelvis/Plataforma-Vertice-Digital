import type { Metadata } from "next";
import { ArrowRight, Code2, Cpu, Database, FolderGit2, GraduationCap, Layers, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/site/section";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sobre Elvis Marcelo — Fundador",
  description:
    "Conheça a trajetória de Elvis Marcelo, fundador da Vértice Digital: engenharia de software, arquitetura de sistemas, dados e inteligência artificial.",
  alternates: { canonical: "/sobre" },
};

const STACK_GROUPS = [
  {
    title: "Backend & APIs",
    items: ["Python, Django, Flask e FastAPI", "Integrações entre sistemas por APIs REST", "Processamento assíncrono com Redis e Celery"],
  },
  {
    title: "Frontend & Produto",
    items: ["Aplicações modernas com TypeScript e Next.js", "Portais autenticados e painéis administrativos", "Interfaces responsivas focadas em clareza"],
  },
  {
    title: "Dados, IA & Infraestrutura",
    items: ["Arquitetura e modelagem PostgreSQL / pgvector", "IA generativa, LLMs e arquiteturas RAG", "Infraestrutura com Docker, Nginx, Linux e Git/GitHub"],
  },
];

const PROJECTS = [
  {
    title: "Plataforma Vértice Digital",
    tag: "Ecossistema Full-Stack & IA",
    description:
      "Mais do que um site institucional: uma plataforma integrada que reúne apresentação de serviços, portal do cliente, CRM administrativo, trilhas de auditoria, rastreabilidade de operações e assistente de inteligência artificial.",
    highlights: ["Módulos desacoplados e evolutivos", "Auditoria e controle de acesso", "Assistente inteligente integrado"],
  },
  {
    title: "Smart Parking — Gestão Inteligente de Estacionamentos",
    tag: "Geoespacial & Assíncrono",
    description:
      "Sistema full-stack voltado à gestão inteligente de estacionamentos, combinando modelagem geoespacial, fila de tarefas assíncronas e integração ponta a ponta entre backend e frontend.",
    highlights: ["Django + PostgreSQL com PostGIS", "Celery, Redis e Next.js", "Gestão operacional e escala arquitetural"],
  },
  {
    title: "Telemetria Industrial & IoT — Projeto UNIVESP",
    tag: "Engenharia de Dados & ML",
    description:
      "Arquitetura de coleta e análise de dados de sensores em cenário industrial, integrando processamento contínuo, modelos preditivos e alertas operacionais.",
    highlights: ["Detecção de anomalias com Machine Learning", "Previsão de séries temporais (24h)", "Motor de alertas para condições críticas"],
  },
];

const PRINCIPLES = [
  {
    num: "01",
    icon: Layers,
    title: "Arquitetura antes da complexidade",
    text: "Uma aplicação precisa ter fundamentos sólidos. Dedico atenção à modelagem de dados, organização do código, separação de responsabilidades e escolhas tecnológicas coerentes com o problema.",
  },
  {
    num: "02",
    icon: Code2,
    title: "Desenvolvimento incremental e transparente",
    text: "A construção acontece por etapas. Organizo funcionalidades, estabeleço prioridades e estruturo entregas que permitem acompanhar a evolução do projeto sem depender de uma caixa-preta.",
  },
  {
    num: "03",
    icon: ShieldCheck,
    title: "Segurança e rastreabilidade",
    text: "Autenticação, autorização, integridade dos dados, controle de acesso e registros de operações fazem parte da concepção de sistemas que precisam ser confiáveis e administráveis.",
  },
  {
    num: "04",
    icon: Sparkles,
    title: "Inteligência artificial com propósito",
    text: "Utilizo IA quando existe uma aplicação concreta: automatizar processos, interpretar informações, apoiar decisões e reduzir tarefas operacionais — sem complexidade gratuita.",
  },
];

export default function SobrePage() {
  return (
    <>
      <PageHeader
        eyebrow="Sobre o Fundador"
        title="Software, dados e inteligência construídos para resolver problemas reais."
        subtitle="Engenharia de Software com fundamento, estratégia e propósito."
      />

      <section className="mx-auto max-w-5xl space-y-16 px-6 pb-24">
        {/* Introdução / Manifesto */}
        <div className="glass space-y-4 rounded-3xl p-8 md:p-10">
          <p className="text-lg font-medium text-white">
            Sou Elvis Marcelo, fundador da Vértice Digital.
          </p>
          <p className="leading-relaxed text-white/75">
            Desenvolvo soluções tecnológicas sob medida, unindo engenharia de software, arquitetura de sistemas,
            inteligência de dados e inteligência artificial para transformar necessidades reais em plataformas
            robustas, escaláveis e bem estruturadas.
          </p>
          <p className="leading-relaxed text-white/75">
            Acredito que um bom software não começa pela interface. Começa pelo entendimento do problema, pela
            organização dos dados e por decisões de arquitetura que sustentem o crescimento da solução. Minha atuação
            está concentrada em construir sistemas que façam sentido tecnicamente, atendam aos objetivos do negócio e
            estejam preparados para evoluir.
          </p>
          <div className="pt-2">
            <a
              href="https://github.com/domelvis"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-cyan hover:underline"
            >
              <FolderGit2 className="size-4" aria-hidden="true" />
              Explorar repositórios no GitHub (github.com/domelvis)
            </a>
          </div>
        </div>

        {/* Trajetória na Tecnologia */}
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan">Formação & Evolução</p>
            <h2 className="mt-1 text-2xl font-semibold text-white">Minha trajetória na tecnologia</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <article className="glass space-y-3 rounded-2xl p-6">
              <div className="flex items-center gap-3 text-cyan">
                <Database className="size-5 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">Base Técnica — ETEC</span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                Uma base construída em engenharia de sistemas
              </h3>
              <p className="text-sm leading-relaxed text-white/70">
                Minha trajetória começou com a busca por compreender como os sistemas funcionam por trás das
                interfaces. Durante minha formação técnica em <strong>Análise e Desenvolvimento de Sistemas pela ETEC</strong>,
                concluída ao longo de dois anos, desenvolvi uma base sólida em lógica de programação, modelagem
                relacional, engenharia de banco de dados e arquitetura de sistemas.
              </p>
              <p className="text-sm leading-relaxed text-white/70">
                Esse período moldou minha maneira de pensar: antes de escrever código, é necessário compreender a
                estrutura, as relações entre os dados e a lógica que mantém uma aplicação estável e evolutiva.
              </p>
            </article>

            <article className="glass space-y-3 rounded-2xl p-6">
              <div className="flex items-center gap-3 text-cyan">
                <GraduationCap className="size-5 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">Graduação — UNIVESP SP</span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                A evolução para dados e inteligência
              </h3>
              <p className="text-sm leading-relaxed text-white/70">
                Atualmente, curso <strong>Tecnologia da Informação e Ciência de Dados na UNIVESP</strong> —
                Universidade Virtual do Estado de São Paulo —, ampliando minha visão para além do desenvolvimento
                tradicional.
              </p>
              <p className="text-sm leading-relaxed text-white/70">
                Aprofundo conhecimentos em análise estatística, Machine Learning, engenharia de dados, computação em
                nuvem, telemetria e Internet das Coisas (IoT): não basta armazenar dados; é preciso estruturá-los,
                identificar padrões e transformá-los em recursos úteis para a tomada de decisão.
              </p>
            </article>
          </div>

          {/* Stack / Aprendizado aplicado */}
          <div className="glass space-y-5 rounded-2xl p-6 md:p-8">
            <div className="flex items-center gap-3 text-cyan">
              <Cpu className="size-5 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-white">Aprendizado aplicado à construção de sistemas</h3>
            </div>
            <p className="text-sm leading-relaxed text-white/70">
              Paralelamente à formação acadêmica, desenvolvo projetos práticos cobrindo o ciclo completo de um produto
              digital — da modelagem inicial à aplicação, infraestrutura, integração e evolução contínua:
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {STACK_GROUPS.map((group) => (
                <div key={group.title} className="rounded-xl border border-line bg-white/[0.02] p-4">
                  <p className="text-sm font-medium text-white">{group.title}</p>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-white/65">
                    {group.items.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Da teoria à prática */}
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan">Engenharia Aplicada</p>
            <h2 className="mt-1 text-2xl font-semibold text-white">Da teoria à prática</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/65">
              Conhecimento técnico precisa ser colocado à prova em projetos concretos. Cada sistema desenvolvido atua
              como ambiente real de arquitetura, integração e engenharia de dados.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {PROJECTS.map((project) => (
              <article key={project.title} className="glass flex flex-col justify-between rounded-2xl p-6">
                <div className="space-y-3">
                  <span className="inline-block rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-xs font-medium text-cyan">
                    {project.tag}
                  </span>
                  <h3 className="text-base font-semibold text-white">{project.title}</h3>
                  <p className="text-sm leading-relaxed text-white/65">{project.description}</p>
                </div>
                <ul className="mt-5 space-y-1.5 border-t border-line pt-4 text-xs text-white/60">
                  {project.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Como eu trabalho */}
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan">Método & Padrão</p>
            <h2 className="mt-1 text-2xl font-semibold text-white">Como eu trabalho</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {PRINCIPLES.map(({ num, icon: Icon, title, text }) => (
              <div key={num} className="glass space-y-2.5 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-cyan">{num}</span>
                  <Icon className="size-4 text-cyan/80" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-white">{title}</h3>
                <p className="text-sm leading-relaxed text-white/65">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* O que estou construindo + CTA */}
        <div className="glass rounded-3xl border border-cyan/20 p-8 md:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan">Vértice Digital</p>
              <h2 className="text-2xl font-semibold text-white">Vamos conversar sobre o seu projeto?</h2>
              <p className="text-sm leading-relaxed text-white/70">
                A Vértice Digital nasce da união entre formação em tecnologia, prática de desenvolvimento e visão de
                arquitetura para entregar plataformas web, APIs, sistemas de dados, automações e soluções com
                inteligência artificial.
              </p>
              <p className="text-sm leading-relaxed text-white/70">
                Se você tem um processo que precisa ser automatizado, uma operação que necessita de um sistema próprio
                ou uma ideia que exige estrutura técnica sólida, vamos avaliar juntos o seu cenário.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-line bg-white/[0.02] p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-white/50">Frentes de atuação</p>
              <ul className="space-y-2 text-sm text-white/75">
                <li>• Plataformas web e sistemas de gestão sob medida</li>
                <li>• APIs e integrações entre aplicações</li>
                <li>• Sistemas de dados, automação e processamento</li>
                <li>• Soluções com inteligência artificial, LLMs e IoT</li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-3">
                <Button asChild size="sm">
                  <Link href="/contato">
                    Vamos conversar <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href="/portfolio">Conheça meus projetos</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
