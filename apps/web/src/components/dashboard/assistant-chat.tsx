"use client";

import { Bot, Loader2, Send } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ClientApiError } from "@/lib/client";
import type { AssistantAnswer } from "@/lib/types";

interface Message {
  role: "user" | "assistant";
  text: string;
  sources?: AssistantAnswer["sources"];
}

const SUGGESTIONS = ["Quanto tempo leva um MVP?", "Como vocês usam IA?", "Como funciona o processo de projeto?"];

export function AssistantChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function ask(query: string) {
    if (!query.trim() || busy) return;
    setMessages((m) => [...m, { role: "user", text: query }]);
    setBusy(true);
    try {
      const res = await api<AssistantAnswer>("ai/assistant", { method: "POST", json: { query } });
      setMessages((m) => [...m, { role: "assistant", text: res.answer, sources: res.sources }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", text: e instanceof ClientApiError ? e.message : "Falha de conexão." }]);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="glass flex h-[70vh] max-w-3xl flex-col rounded-2xl">
      <div className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite">
        {messages.length === 0 && (
          <div className="grid h-full place-items-center text-center">
            <div>
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-linear-to-br from-azure to-cyan text-ink"><Bot /></span>
              <p className="mt-4 text-white/60">Pergunte sobre a Vértice. As respostas vêm da nossa base de conhecimento (RAG).</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => ask(s)} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:border-cyan/50 hover:text-white">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
            <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "bg-azure text-white" : "bg-white/8 text-white/85"}`}>
              {m.text}
              {m.sources && m.sources.length > 0 && (
                <p className="mt-3 border-t border-white/10 pt-2 text-xs text-white/45">
                  Fontes: {[...new Set(m.sources.map((s) => s.document_title))].join(" · ")}
                </p>
              )}
            </div>
          </div>
        ))}
        {busy && <p className="flex items-center gap-2 text-sm text-white/50"><Loader2 className="size-4 animate-spin" /> Consultando a base…</p>}
      </div>
      <form
        className="flex gap-2 border-t border-line p-4"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input.current?.value ?? "");
        }}
      >
        <label htmlFor="pergunta" className="sr-only">Sua pergunta</label>
        <Input id="pergunta" ref={input} placeholder="Digite sua pergunta…" maxLength={1000} autoComplete="off" />
        <Button type="submit" size="icon" className="size-11 shrink-0" disabled={busy} aria-label="Enviar"><Send /></Button>
      </form>
    </div>
  );
}
