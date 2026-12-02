import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-navy-950/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-white/55">
            Plataformas, integrações e inteligência artificial sob medida. Engenharia séria, entrega incremental.
          </p>
        </div>
        <nav aria-label="Rodapé" className="text-sm">
          <p className="mb-3 font-medium text-white">Empresa</p>
          <ul className="space-y-2 text-white/55">
            <li><Link className="hover:text-cyan" href="/sobre">Sobre</Link></li>
            <li><Link className="hover:text-cyan" href="/servicos">Serviços</Link></li>
            <li><Link className="hover:text-cyan" href="/portfolio">Portfólio</Link></li>
            <li><Link className="hover:text-cyan" href="/blog">Blog</Link></li>
            <li><Link className="hover:text-cyan" href="/privacidade">Privacidade (LGPD)</Link></li>
            <li><Link className="hover:text-cyan" href="/termos">Termos de Uso</Link></li>
          </ul>
        </nav>
        <div className="text-sm">
          <p className="mb-3 font-medium text-white">Contato</p>
          <ul className="space-y-2 text-white/55">
            <li><Link className="hover:text-cyan" href="/contato">Solicitar proposta</Link></li>
            <li><Link className="hover:text-cyan" href="/login">Portal do cliente</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} Vértice Digital. Todos os direitos reservados a Elvis Marcelo.
      </div>
    </footer>
  );
}
