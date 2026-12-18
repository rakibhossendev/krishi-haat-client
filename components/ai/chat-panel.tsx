"use client"

import { useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { Bot, Loader2, Send, Sparkles, User as UserIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { authClient } from "@/lib/auth-client"
import { API_PATHS } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  isError?: boolean
}

interface AssistantResponse {
  reply: string
}

const EXAMPLE_PROMPTS = [
  "Which mango or seasonal harvest batches are currently open?",
  "How does pre-ordering and SSLCommerz payment work on KrishiHaat?",
  "What are general storage tips for fresh Rajshahi mangoes?",
  "What is the minimum order quantity and delivery process?",
] as const

export function ChatPanel() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Assalamu Alaikum! I am the KrishiHaat Harvest Assistant. Ask me about currently open harvest batches, crop storage tips, or how pre-orders and payments work.",
    },
  ])
  const nextIdRef = useRef(0)
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)

  function createMessageId(prefix: string) {
    nextIdRef.current += 1
    return `${prefix}-${nextIdRef.current}`
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isSending) return

    const userMsg: ChatMessage = {
      id: createMessageId("user"),
      role: "user",
      content: trimmed,
    }

    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsSending(true)

    try {
      const data = await api.post<AssistantResponse>(
        `${API_PATHS.ai}/assistant`,
        { message: trimmed }
      )
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("assistant"),
          role: "assistant",
          content: data.reply,
        },
      ])
    } catch (error) {
      let friendlyMessage =
        "The AI assistant could not respond right now. Please try again in a moment."

      if (error instanceof ApiError) {
        if (error.status === 429) {
          friendlyMessage =
            "Too many questions in a short time or AI quota reached. Please wait a minute and try again."
        } else if (error.status === 503) {
          friendlyMessage =
            "The AI assistant is currently unavailable because it has not been configured on the server."
        } else if (error.message) {
          friendlyMessage = error.message
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("error"),
          role: "assistant",
          content: friendlyMessage,
          isError: true,
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(input)
  }

  if (isSessionPending) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-border bg-card p-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span>Checking your session…</span>
        </div>
      </div>
    )
  }

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Sparkles className="size-6" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">
          Sign in to use the Harvest Assistant
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Our Gemini-powered assistant answers questions using live KrishiHaat
          harvest batches and crop catalog data. Sign in to start chatting.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/login?redirect=/assistant"
            className={cn(
              buttonVariants({ variant: "default" }),
              "rounded-full"
            )}
          >
            Sign in
          </Link>
          <Link
            href="/batches"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-full"
            )}
          >
            Browse Batches
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border bg-muted/40 px-5 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Bot className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                KrishiHaat Harvest Assistant
              </p>
              <p className="text-xs text-muted-foreground">
                Grounded in live open batches &amp; active crops
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            AI Guidance
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:max-h-[460px] sm:min-h-[360px]">
        {messages.map((msg) => {
          const isUser = msg.role === "user"
          return (
            <div
              key={msg.id}
              className={cn(
                "flex items-start gap-3",
                isUser ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border",
                  isUser
                    ? "border-primary/20 bg-primary text-primary-foreground"
                    : "border-border bg-muted text-foreground"
                )}
              >
                {isUser ? (
                  <UserIcon className="size-4" />
                ) : (
                  <Bot className="size-4" />
                )}
              </div>
              <div
                className={cn(
                  "max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                  isUser
                    ? "bg-primary text-primary-foreground"
                    : msg.isError
                      ? "border border-destructive/30 bg-destructive/10 text-destructive"
                      : "bg-muted text-foreground"
                )}
              >
                {msg.content}
              </div>
            </div>
          )
        })}

        {isSending && (
          <div className="flex items-start gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-foreground">
              <Bot className="size-4" />
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-2.5 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              <span>Thinking…</span>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-border bg-muted/20 px-5 py-3">
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          Try asking:
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isSending}
              onClick={() => void sendMessage(prompt)}
              className="rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border bg-card p-4"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isSending}
          maxLength={600}
          placeholder="Ask about open harvest batches, crops, or pre-ordering…"
          aria-label="Ask the Harvest Assistant"
          className="h-10 flex-1 rounded-full border border-input bg-background px-4 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50"
        />
        <Button
          type="submit"
          disabled={isSending || !input.trim()}
          className="h-10 rounded-full px-4"
        >
          {isSending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          <span className="sr-only sm:not-sr-only sm:ml-1.5">Send</span>
        </Button>
      </form>

      <div className="border-t border-border bg-muted/30 px-5 py-2 text-[11px] text-muted-foreground">
        General agricultural and storage tips are AI-generated guidance and not
        a substitute for verified agronomy advice. Batch prices and stock
        reflect live marketplace data.
      </div>
    </div>
  )
}
