import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/section";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Condições gerais de uso do site institucional, portal do cliente e serviços da Vértice Digital.",
  alternates: { canonical: "/termos" },
};

export default function TermosPage() {
  return (
    <>
      <PageHeader
        eyebrow="Condições Gerais"
        title="Termos de Uso"
        subtitle="Regras de acesso e utilização dos conteúdos, formulários e ambientes da Vértice Digital."
      />
      <section className="mx-auto max-w-4xl space-y-8 px-6 pb-24 text-sm leading-relaxed text-white/70">
        <div className="glass space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-white">1. Escopo da plataforma</h2>
          <p>
            Este ambiente apresenta os serviços, estudos de caso, artigos técnicos e canais de atendimento da
            Vértice Digital, além de disponibilizar áreas autenticadas para gestão de projetos e acompanhamento de
            entregas.
          </p>
        </div>

        <div className="glass space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-white">2. Responsabilidades e uso adequado</h2>
          <p>
            O usuário compromete-se a fornecer informações verdadeiras ao enviar solicitações e a não realizar
            tentativas de acesso não autorizado, exploração de vulnerabilidades ou automações abusivas que
            comprometam a disponibilidade dos serviços.
          </p>
        </div>

        <div className="glass space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-white">3. Propriedade intelectual e atualizações</h2>
          <p>
            Marcas, textos, interfaces, códigos e materiais técnicos exibidos pertencem à Vértice Digital ou aos
            respectivos titulares, sendo vedada a reprodução comercial sem autorização prévia. Estes termos podem
            ser atualizados periodicamente; dúvidas podem ser enviadas pela{" "}
            <Link href="/contato" className="text-cyan underline underline-offset-4">
              página de contato
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
