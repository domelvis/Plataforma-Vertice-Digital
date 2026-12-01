"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldLabel, Input, Textarea } from "@/components/ui/input";
import { api, ClientApiError } from "@/lib/client";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "ok" } | { kind: "error"; message: string };

export function ContactForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState({ kind: "sending" });
    try {
      await api("leads", { method: "POST", json: data });
      form.reset();
      setState({ kind: "ok" });
    } catch (err) {
      setState({ kind: "error", message: err instanceof ClientApiError ? err.message : "Falha de conexão. Tente novamente." });
    }
  }

  if (state.kind === "ok") {
    return (
      <div role="status" className="glass rounded-2xl p-10 text-center">
        <CheckCircle2 className="mx-auto size-12 text-cyan" aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-semibold text-white">Mensagem recebida!</h3>
        <p className="mt-2 text-white/60">Nosso time comercial retornará em até 1 dia útil.</p>
        <Button variant="outline" className="mt-6" onClick={() => setState({ kind: "idle" })}>
          Enviar outra mensagem
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="glass space-y-5 rounded-2xl p-6 sm:p-8" aria-label="Formulário de contato">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="name">Nome</FieldLabel>
          <Input id="name" name="name" required maxLength={150} autoComplete="name" placeholder="Seu nome" />
        </div>
        <div>
          <FieldLabel htmlFor="email">E-mail corporativo</FieldLabel>
          <Input id="email" name="email" type="email" required autoComplete="email" placeholder="voce@empresa.com" />
        </div>
        <div>
          <FieldLabel htmlFor="phone">Telefone / WhatsApp</FieldLabel>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+55 11 90000-0000" />
        </div>
        <div>
          <FieldLabel htmlFor="company_name">Empresa</FieldLabel>
          <Input id="company_name" name="company_name" autoComplete="organization" placeholder="Nome da empresa" />
        </div>
      </div>
      <div>
        <FieldLabel htmlFor="message">Como podemos ajudar?</FieldLabel>
        <Textarea id="message" name="message" required maxLength={5000} placeholder="Conte sobre o desafio, prazo e objetivos." />
      </div>
      {/* honeypot anti-bot: invisível para humanos; bots costumam preencher */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Não preencha <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.kind === "error" && (
        <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {state.message}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={state.kind === "sending"}>
        {state.kind === "sending" ? <Loader2 className="animate-spin" /> : null}
        {state.kind === "sending" ? "Enviando…" : "Enviar mensagem"}
      </Button>
    </form>
  );
}
