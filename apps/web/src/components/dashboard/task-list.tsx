"use client";

import { useState } from "react";
import { Select } from "@/components/ui/input";
import { api, ClientApiError } from "@/lib/client";
import type { Task } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const LABEL = { todo: "A fazer", doing: "Em andamento", done: "Concluída" } as const;

export function TaskList({ initial, editable }: { initial: Task[]; editable: boolean }) {
  const [tasks, setTasks] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  async function update(task: Task, status: Task["status"]) {
    const previous = tasks;
    setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, status } : t)));
    setError(null);
    try {
      await api(`projects/tasks/${task.id}`, { method: "PATCH", json: { status } });
    } catch (e) {
      setTasks(previous);
      setError(e instanceof ClientApiError ? e.message : "Falha ao atualizar a tarefa.");
    }
  }

  return (
    <div>
      {error && <p role="alert" className="mb-3 text-sm text-red-300">{error}</p>}
      <ul className="divide-y divide-line">
        {tasks.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className={t.status === "done" ? "text-white/45 line-through" : "text-white"}>{t.title}</p>
              <p className="text-xs text-white/40">{t.assignee_email ?? "Sem responsável"} · prazo {formatDate(t.due_date)}</p>
            </div>
            {editable ? (
              <Select aria-label={`Status da tarefa ${t.title}`} className="h-9 w-40" value={t.status} onChange={(e) => update(t, e.target.value as Task["status"])}>
                {Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            ) : (
              <span className="text-sm text-white/60">{LABEL[t.status]}</span>
            )}
          </li>
        ))}
        {tasks.length === 0 && <li className="py-6 text-center text-sm text-white/45">Nenhuma tarefa.</li>}
      </ul>
    </div>
  );
}
