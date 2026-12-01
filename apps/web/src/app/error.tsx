"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">Algo deu errado</h1>
        <p className="mt-2 text-white/55">Não conseguimos carregar esta página agora. Tente novamente em instantes.</p>
        <Button className="mt-8" onClick={reset}>Tentar novamente</Button>
      </div>
    </main>
  );
}
