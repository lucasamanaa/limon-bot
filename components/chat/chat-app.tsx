"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Lock } from "lucide-react"
import type { ChatButton, ChatMessage, TokenUsage } from "@/lib/chat-types"
import {
  API_BASE_URL,
  fetchOrderById,
  formatArs,
  getSessionId,
  parsePaymentCard,
  PAYMENT_CHANNEL_NAME,
  resetChatSession,
  resetSessionId,
  sendChatMessage,
} from "@/lib/chat-api"
import { BusinessInfoSheet } from "./business-info-sheet"
import { ChatHeader } from "./chat-header"
import { ChatInput } from "./chat-input"
import { MessageBubble, TypingBubble } from "./message-bubble"

const EMPTY_USAGE: TokenUsage = { inputTokens: 0, outputTokens: 0, totalTokens: 0, costUsd: 0 }

function createWelcomeMessage(): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role: "bot",
    createdAt: Date.now(),
    text: "¡Hola! 👋 Bienvenido a *Limón y Sal Viandas* (España 187). Soy tu asistente de pedidos.\n\nContamos con dos *Menús del Día*, además de *ensaladas, tartas, sándwiches, pan de molde, cosas dulces y bebidas* (o podés pedir algo personalizado sujeto a revisión de cocina). ¿Cómo querés empezar?",
    buttons: [
      { id: "opt_menu_dia", title: "🍽️ Ver Menú 1 y Menú 2" },
      { id: "opt_ensaladas_tartas", title: "🥗 Ensaladas y Tartas" },
      { id: "opt_sandwiches_dulces", title: "🥪 Sándwiches y Dulces" },
      { id: "opt_ubicacion", title: "📍 Ubicación del local" },
    ],
  }
}

export function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()])
  const [isTyping, setIsTyping] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [usage, setUsage] = useState<TokenUsage>(EMPTY_USAGE)
  const [requestCount, setRequestCount] = useState(0)
  const [watchingSpecialOrderId, setWatchingSpecialOrderId] = useState<string | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)
  const generationRef = useRef(0)
  const confirmedOrderIdsRef = useRef<Set<string>>(new Set())
  const resolvedSpecialIdsRef = useRef<Set<string>>(new Set())
  const pendingOrderIdRef = useRef<string | null>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [messages, isTyping])

  const markOrderPaidInChat = useCallback(
    (orderId: string, orderCode: string, totalArs: number) => {
      if (confirmedOrderIdsRef.current.has(orderId)) return
      confirmedOrderIdsRef.current.add(orderId)
      if (pendingOrderIdRef.current === orderId) {
        pendingOrderIdRef.current = null
      }

      setMessages((prev) => {
        const updated = prev.map((msg) =>
          msg.paymentCard && msg.paymentCard.orderId === orderId
            ? {
                ...msg,
                paymentCard: { ...msg.paymentCard, paymentStatus: "paid" as const },
              }
            : msg,
        )
        return [
          ...updated,
          {
            id: crypto.randomUUID(),
            role: "bot",
            createdAt: Date.now(),
            text: `✅ *¡Pago corroborado!* Confirmamos tu pedido *${orderCode}* por *${formatArs(totalArs)}*.\n\nYa ingresó a nuestra cocina para prepararlo. Si necesitás consultar el estado más tarde o encargar algo más, escribime por acá.`,
          },
        ]
      })
    },
    [],
  )

  // Escuchar en tiempo real la decisión de Cristian sobre un pedido personalizado (SSE)
  useEffect(() => {
    if (!watchingSpecialOrderId || typeof EventSource === "undefined") return

    const orderId = watchingSpecialOrderId
    const es = new EventSource(`${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}/stream`)

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (!data || !data.type) return

        if (data.type === "order_approved" && !resolvedSpecialIdsRef.current.has(orderId)) {
          resolvedSpecialIdsRef.current.add(orderId)
          const order = data.order
          const paymentCard = parsePaymentCard(data.payment_card)
          const totalArs = Number(order?.total_ars || paymentCard?.totalArs || 0)
          const adminNote = order?.admin_note ? `\n\n💬 *Nota de cocina:* ${order.admin_note}` : ""

          if (paymentCard) {
            pendingOrderIdRef.current = paymentCard.orderId
          }

          setMessages((prev) => {
            const updated = prev.map((msg) =>
              msg.specialOrderCard && msg.specialOrderCard.orderId === orderId
                ? {
                    ...msg,
                    specialOrderCard: {
                      ...msg.specialOrderCard,
                      approvalStatus: "approved" as const,
                      adminNote: order?.admin_note ?? null,
                      finalTotalArs: totalArs,
                    },
                  }
                : msg,
            )
            return [
              ...updated,
              {
                id: crypto.randomUUID(),
                role: "bot",
                createdAt: Date.now(),
                text: `🎉 *¡Buenas noticias!* Cristian aprobó tu pedido personalizado *${order?.order_code || ""}* por un total de *${formatArs(totalArs)}*.${adminNote}\n\nTocá el botón de arriba para completar el pago y pasarlo a cocina.`,
                paymentCard,
              },
            ]
          })

          setWatchingSpecialOrderId(null)
          es.close()
        } else if (data.type === "order_rejected" && !resolvedSpecialIdsRef.current.has(orderId)) {
          resolvedSpecialIdsRef.current.add(orderId)
          const order = data.order
          const reason =
            order?.admin_note || "Por el momento cocina no puede preparar este pedido especial."

          setMessages((prev) => {
            const updated = prev.map((msg) =>
              msg.specialOrderCard && msg.specialOrderCard.orderId === orderId
                ? {
                    ...msg,
                    specialOrderCard: {
                      ...msg.specialOrderCard,
                      approvalStatus: "rejected" as const,
                      adminNote: reason,
                    },
                  }
                : msg,
            )
            return [
              ...updated,
              {
                id: crypto.randomUUID(),
                role: "bot",
                createdAt: Date.now(),
                text: `😔 Cristian revisó tu pedido personalizado *${order?.order_code || ""}* y lamentablemente no podemos tomarlo hoy.\n\n*Motivo:* ${reason}\n\n¿Querés que te muestre los Menús del Día o nuestras opciones fijas?`,
                buttons: [
                  { id: "opt_menu_dia", title: "🍽️ Ver Menú 1 y Menú 2" },
                  { id: "opt_ensaladas_tartas", title: "🥗 Ensaladas y Tartas" },
                  { id: "opt_sandwiches_dulces", title: "🥪 Sándwiches y Dulces" },
                ],
              },
            ]
          })

          setWatchingSpecialOrderId(null)
          es.close()
        }
      } catch {
        // Ignorar eventos no-JSON o keep-alive
      }
    }

    return () => {
      es.close()
    }
  }, [watchingSpecialOrderId])

  // Corroborar pago por BroadcastChannel, storage y al volver a la pestaña del chat
  useEffect(() => {
    const checkPendingAgainstBackend = async () => {
      const orderId = pendingOrderIdRef.current
      if (!orderId || confirmedOrderIdsRef.current.has(orderId)) return
      try {
        const order = await fetchOrderById(orderId)
        if (order.payment_status === "paid") {
          markOrderPaidInChat(order.order_id, order.order_code, order.total_ars)
        }
      } catch {
        // Ignorar errores transitorios
      }
    }

    const handlePayload = (payload: any) => {
      if (!payload || payload.type !== "PAYMENT_CONFIRMED") return
      if (payload.sessionId && payload.sessionId !== getSessionId()) return
      markOrderPaidInChat(payload.orderId, payload.orderCode, payload.totalArs)
    }

    let channel: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(PAYMENT_CHANNEL_NAME)
      channel.onmessage = (event) => handlePayload(event.data)
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key !== "limon-y-sal-last-paid" || !e.newValue) return
      try {
        handlePayload(JSON.parse(e.newValue))
      } catch {
        // Ignorar JSON inválido
      }
    }

    const onFocus = () => void checkPendingAgainstBackend()
    const onVisibility = () => {
      if (document.visibilityState === "visible") void checkPendingAgainstBackend()
    }

    window.addEventListener("storage", onStorage)
    window.addEventListener("focus", onFocus)
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      channel?.close()
      window.removeEventListener("storage", onStorage)
      window.removeEventListener("focus", onFocus)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [markOrderPaidInChat])

  const send = async (text: string, buttonId: string | null = null) => {
    if (isTyping) return
    const generation = generationRef.current
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", text, createdAt: Date.now() }])
    setIsTyping(true)

    try {
      const reply = await sendChatMessage({ sessionId: getSessionId(), message: text, buttonId })
      if (generation !== generationRef.current) return
      const now = Date.now()
      const botMessages: ChatMessage[] = reply.messages.length
        ? reply.messages.map((m, i) => ({ ...m, id: crypto.randomUUID(), role: "bot", createdAt: now + i }))
        : [{ id: crypto.randomUUID(), role: "bot", createdAt: now, text: "_(Sin respuesta del asistente)_" }]

      for (const m of botMessages) {
        if (m.paymentCard && m.paymentCard.paymentStatus === "pending_payment") {
          pendingOrderIdRef.current = m.paymentCard.orderId
        }
        if (m.specialOrderCard && m.specialOrderCard.approvalStatus === "pending_approval") {
          setWatchingSpecialOrderId(m.specialOrderCard.orderId)
        }
      }

      setMessages((prev) => [...prev, ...botMessages])
      setRequestCount((c) => c + 1)
      if (reply.usage) {
        const u = reply.usage
        setUsage((prev) => ({
          inputTokens: prev.inputTokens + u.inputTokens,
          outputTokens: prev.outputTokens + u.outputTokens,
          totalTokens: prev.totalTokens + u.totalTokens,
          costUsd: prev.costUsd + u.costUsd,
        }))
      }
    } catch (error) {
      if (generation !== generationRef.current) return
      const detail = error instanceof Error ? error.message : "Error desconocido"
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          createdAt: Date.now(),
          isError: true,
          text: `No pudimos conectar con el asistente (${detail}). Verificá que el backend esté disponible e intentá nuevamente.`,
        },
      ])
    } finally {
      if (generation === generationRef.current) setIsTyping(false)
    }
  }

  const handleButton = (button: ChatButton) => send(button.title, button.id)

  const handleReset = () => {
    const previousSessionId = getSessionId()
    void resetChatSession(previousSessionId)
    generationRef.current += 1
    confirmedOrderIdsRef.current.clear()
    resolvedSpecialIdsRef.current.clear()
    pendingOrderIdRef.current = null
    setWatchingSpecialOrderId(null)
    resetSessionId()
    setMessages([createWelcomeMessage()])
    setUsage(EMPTY_USAGE)
    setRequestCount(0)
    setIsTyping(false)
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#0b141a]">
      <ChatHeader isTyping={isTyping} onOpenInfo={() => setInfoOpen(true)} />

      <main className="relative min-h-0 flex-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[url('/chat-doodles.png')] bg-[length:420px_420px] bg-repeat opacity-[0.06]"
        />
        <div
          ref={scrollRef}
          className="relative h-full overflow-y-auto pb-4 [scrollbar-color:#374045_transparent] [scrollbar-width:thin]"
          role="log"
          aria-label="Conversación con Limón y Sal Viandas"
        >
          <div className="flex flex-col items-center gap-2 px-4 pt-4 pb-2">
            <span className="rounded-lg bg-[#182229] px-3 py-1.5 text-[12.5px] uppercase text-[#8696a0] shadow">Hoy</span>
            <p className="flex max-w-md items-start gap-1.5 rounded-lg bg-[#182229] px-3 py-1.5 text-center text-[12.5px] leading-snug text-[#ffd279] shadow">
              <Lock className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
              <span>Chat oficial de Limón y Sal Viandas. En modo demo el link de pago simula la acreditación para pasar tu pedido a cocina.</span>
            </p>
          </div>

          {messages.map((message, i) => (
            <MessageBubble
              key={message.id}
              message={message}
              showTail={i === 0 || messages[i - 1].role !== message.role}
              disabled={isTyping}
              onButtonClick={handleButton}
            />
          ))}
          {isTyping && <TypingBubble />}
        </div>
      </main>

      <ChatInput disabled={isTyping} onSend={(text) => send(text)} onReset={handleReset} />

      <BusinessInfoSheet open={infoOpen} onOpenChange={setInfoOpen} usage={usage} requestCount={requestCount} />
    </div>
  )
}