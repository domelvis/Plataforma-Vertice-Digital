import type { Metadata } from "next";
import { Clock, Mail, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/site/contact-form";
import { PageHeader } from "@/components/site/section";

export const metadata: Metadata = {
  title: "Contato",
  description: "Conte seu desafio e receba uma proposta da Vértice Digital.",
  alternates: { canonical: "/contato" },
};

export default function ContatoPage() {
  return (
    <>
      <PageHeader eyebrow="Contato" title="Vamos conversar sobre o seu projeto" subtitle="Respondemos em até 1 dia útil." />
      <section className="mx-auto grid max-w-5xl gap-8 px-6 pb-24 lg:grid-cols-[1fr_320px]">
        <ContactForm />
        <aside className="space-y-4 text-sm text-white/65">
          {[
            { icon: Clock, title: "Retorno rápido", text: "Primeiro contato em até 1 dia útil." },
            { icon: ShieldCheck, title: "Confidencial", text: "Suas informações são tratadas com sigilo." },
            { icon: Mail, title: "Proposta clara", text: "Escopo, prazo e investimento detalhados." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="glass flex gap-4 rounded-2xl p-5">
              <Icon className="mt-0.5 size-5 shrink-0 text-cyan" aria-hidden="true" />
              <div>
                <p className="font-medium text-white">{title}</p>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </aside>
      </section>
    </>
  );
}
