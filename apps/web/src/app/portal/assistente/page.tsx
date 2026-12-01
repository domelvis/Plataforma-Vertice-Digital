import { AssistantChat } from "@/components/dashboard/assistant-chat";

export const metadata = { title: "Assistente" };

export default function PortalAssistant() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Assistente</h1>
      <AssistantChat />
    </div>
  );
}
