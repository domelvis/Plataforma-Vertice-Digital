import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="font-display text-7xl font-semibold text-gradient">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-white">Página não encontrada</h1>
        <p className="mt-2 text-white/55">O endereço pode ter mudado ou não existe mais.</p>
        <Button asChild className="mt-8">
          <Link href="/">Voltar ao início</Link>
        </Button>
      </div>
    </main>
  );
}
