import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/section";

export const metadata: Metadata = {
  title: "Política de Privacidade (LGPD)",
  description: "Como a Vértice Digital coleta, trata e protege dados pessoais em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).",
  alternates: { canonical: "/privacidade" },
};

export default function PrivacidadePage() {
  return (
    <>
      <PageHeader
        eyebrow="LGPD & Privacidade"
        title="Política de Privacidade"
        subtitle="Transparência e proteção de dados pessoais conforme a Lei nº 13.709/2018 (LGPD)."
      />
      <section className="mx-auto max-w-4xl space-y-8 px-6 pb-24 text-sm leading-relaxed text-white/70">
        <div className="glass space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-white">1. Dados coletados e finalidade</h2>
          <p>
            Coletamos informações fornecidas voluntariamente nos formulários de contato e solicitação de proposta
            (nome, e-mail, telefone, empresa e contexto do projeto), além de dados de autenticação e uso nos
            ambientes autenticados da plataforma quando aplicável. Esses dados são utilizados para responder
            consultas, elaborar propostas técnicas e comerciais, prestar serviços contratados e manter a segurança
            operacional do sistema.
          </p>
        </div>

        <div className="glass space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-white">2. Bases legais e retenção</h2>
          <p>
            O tratamento ocorre com base no consentimento do titular, na execução de procedimentos preliminares ou
            de contrato, no cumprimento de obrigação legal ou regulatória e no legítimo interesse para segurança
            da informação e prevenção a fraudes. Registros de auditoria e acesso são mantidos apenas pelo período
            necessário às finalidades legítimas ou exigências legais.
          </p>
        </div>

        <div className="glass space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-white">3. Direitos do titular e contato</h2>
          <p>
            Nos termos da LGPD, você pode solicitar confirmação da existência de tratamento, acesso, correção de
            dados incompletos ou desatualizados, anonimização, portabilidade ou eliminação quando cabível. Para
            exercer seus direitos ou esclarecer dúvidas sobre privacidade, entre em contato pelo{" "}
            <Link href="/contato" className="text-cyan underline underline-offset-4">
              canal de contato da plataforma
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
