"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldLabel, Input } from "@/components/ui/input";
import { authApi, ClientApiError } from "@/lib/client";
import type { User } from "@/lib/types";

export function destinationFor(user: Pick<User, "role">): string {
  return user.role === "client" ? "/portal" : "/admin";
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const { user } = await authApi<{ user: User }>(mode, data);
      router.replace(destinationFor(user));
      router.refresh();
    } catch (err) {
      setError(err instanceof ClientApiError ? err.message : "Falha de conexão. Tente novamente.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="glass w-full max-w-md space-y-5 rounded-2xl p-8" aria-label={isLogin ? "Entrar" : "Criar conta"}>
      <div>
        <h1 className="text-2xl font-semibold text-white">{isLogin ? "Entrar na plataforma" : "Criar conta de cliente"}</h1>
        <p className="mt-1 text-sm text-white/55">
          {isLogin ? "Acesse o painel ou o portal do cliente." : "Acompanhe seus projetos e converse com o assistente."}
        </p>
      </div>
      {!isLogin && (
        <div>
          <FieldLabel htmlFor="full_name">Nome completo</FieldLabel>
          <Input id="full_name" name="full_name" required autoComplete="name" />
        </div>
      )}
      <div>
        <FieldLabel htmlFor="email">E-mail</FieldLabel>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div>
        <FieldLabel htmlFor="password">Senha</FieldLabel>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={isLogin ? undefined : 8}
          autoComplete={isLogin ? "current-password" : "new-password"}
        />
      </div>
      {error && (
        <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}
        {isLogin ? "Entrar" : "Criar conta"}
      </Button>
      <p className="text-center text-sm text-white/55">
        {isLogin ? (
          <>Ainda não tem conta? <Link className="text-cyan hover:underline" href="/cadastro">Cadastre-se</Link></>
        ) : (
          <>Já tem conta? <Link className="text-cyan hover:underline" href="/login">Entrar</Link></>
        )}
      </p>
    </form>
  );
}
