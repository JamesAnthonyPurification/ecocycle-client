import type { Metadata } from "next";
import { LuBot } from "react-icons/lu";
import ChatPanel from "@/components/chat/ChatPanel";

export const metadata: Metadata = { title: "AI Recycling Assistant" };

export default function AssistantPage() {
  return (
    <section className="section bg-base-200">
      <div className="container-x max-w-3xl">
        <div className="text-center">
          <span className="section-eyebrow">
            <LuBot /> Powered by Gemini
          </span>
          <h1 className="mt-3 text-4xl font-bold">Ask EcoBot</h1>
          <p className="section-subtitle mx-auto">
            Your AI waste-management assistant: find the right category, learn how materials are recycled and get waste-reduction tips.
          </p>
        </div>
        <div className="card-eco mt-8 flex h-[65vh] min-h-[28rem] flex-col overflow-hidden">
          <ChatPanel className="flex-1" />
        </div>
        <p className="mt-3 text-center text-xs text-base-content/50">
          EcoBot gives general guidance and has no access to your personal records. Check your dashboard for request and payment details.
        </p>
      </div>
    </section>
  );
}
