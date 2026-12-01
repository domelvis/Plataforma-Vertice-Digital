/** Mock decorativo de um painel de IA (estático, sem dados reais) usado no hero. */
import { Bot, ChartNoAxesColumn, Users, Zap } from "lucide-react";

const KPIS = [
  { label: "Receita", value: "R$ 53 mil", delta: "+55%", icon: Zap },
  { label: "Usuários", value: "2.300", delta: "+5%", icon: Users },
  { label: "Leads", value: "+3.052", delta: "+14%", icon: ChartNoAxesColumn },
  { label: "Automação", value: "62%", delta: "+8%", icon: Bot },
];

const BARS = [38, 52, 44, 68, 58, 80, 72, 92];

export function DashboardPreview() {
  return (
    <div
      className="glass relative mx-auto w-full max-w-4xl rounded-3xl p-3 shadow-[0_40px_120px_-30px_rgb(37_99_235/0.55)] sm:p-4"
      role="img"
      aria-label="Pré-visualização de um painel de inteligência artificial"
    >
      <div className="grid gap-3 rounded-2xl bg-ink/70 p-3 sm:grid-cols-[150px_1fr] sm:p-4">
        <aside className="hidden space-y-2 sm:block">
          <p className="mb-3 font-display text-[11px] tracking-widest text-white/40">VÉRTICE · AI</p>
          {["Dashboard", "Leads", "Projetos", "Assistente"].map((item, i) => (
            <div
              key={item}
              className={`rounded-lg px-3 py-2 text-xs ${i === 0 ? "bg-white/10 text-white" : "text-white/45"}`}
            >
              {item}
            </div>
          ))}
        </aside>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {KPIS.map(({ label, value, delta, icon: Icon }) => (
              <div key={label} className="flex items-center justify-between rounded-xl bg-white/5 p-3">
                <div>
                  <p className="text-[10px] text-white/45">{label}</p>
                  <p className="text-sm font-semibold text-white">{value}</p>
                  <p className="text-[10px] text-emerald-400">{delta}</p>
                </div>
                <span className="grid size-8 place-items-center rounded-lg bg-azure text-white">
                  <Icon size={15} />
                </span>
              </div>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-[1.1fr_1fr]">
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs font-medium text-white">Satisfação dos clientes</p>
              <div className="mt-3 flex items-end gap-1.5" aria-hidden="true">
                {BARS.map((h, i) => (
                  <div key={i} className="flex-1 rounded-t bg-linear-to-t from-azure to-cyan" style={{ height: `${h}px` }} />
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs font-medium text-white">Assistente Aura</p>
              <div className="mt-3 space-y-2 text-[11px]">
                <p className="rounded-lg bg-white/5 p-2 text-white/60">Qual a taxa de conversão este mês?</p>
                <p className="rounded-lg bg-azure/20 p-2 text-cyan-300">Conversão de 34%, 8 pontos acima do mês anterior.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
