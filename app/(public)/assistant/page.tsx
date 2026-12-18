import { Sparkles } from "lucide-react"

import { ChatPanel } from "@/components/ai/chat-panel"

export default function AssistantPage() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="size-3.5" />
          <span>Gemini AI Assistant</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Harvest &amp; Marketplace Assistant
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Ask about currently open harvest batches, available crops, minimum
          orders, delivery charges, or general harvest storage tips.
        </p>
      </div>

      <ChatPanel />
    </section>
  )
}
