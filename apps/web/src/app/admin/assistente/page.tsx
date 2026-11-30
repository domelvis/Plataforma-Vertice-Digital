import { AssistantChat } from "@/components/dashboard/assistant-chat";

export const metadata = { title: "Assistente IA" };

export default function AdminAssistant() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Assistente IA</h1>
      <AssistantChat />
    </div>
  );
}
