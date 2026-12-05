"use client"

import { useEffect, useState } from "react"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Loader2,
  Sparkles,
  Store,
  Truck,
  XCircle,
} from "lucide-react"
import { approveSpecialOrder, formatArs, rejectSpecialOrder } from "@/lib/chat-api"
import type { KitchenOrder } from "@/lib/chat-types"

const QUICK_PRICES = [12000, 14000, 16000, 18000]

function formatElapsed(isoString: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(isoString).getTime()) / 1000))
  if (diffSec < 60) return `Hace ${diffSec} seg`
  const mins = Math.floor(diffSec / 60)
  if (mins < 60) return `Hace ${mins} min`
  const hrs = Math.floor(mins / 60)
  return `Hace ${hrs} h ${mins % 60} min`
}

type SpecialOrdersReviewProps = {
  orders: KitchenOrder[]
  onResolved: () => Promise<void> | void
  showEmptyState?: boolean
}

export function SpecialOrdersReview({
  orders,
  onResolved,
  showEmptyState = false,
}: SpecialOrdersReviewProps) {
  const [prices, setPrices] = useState<Record<string, string>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [nowMs, setNowMs] = useState(() => Date.now())

  // Actualizar el contador de tiempo de espera cada 10 segundos
  useEffect(() => {
    if (orders.length === 0) return
    const timer = setInterval(() => setNowMs(Date.now()), 10_000)
    return () => clearInterval(timer)
  }, [orders.length])

  if (orders.length === 0) {
    if (!showEmptyState) return null
    return (
      <section className="rounded-xl border border-white/10 bg-[#111b21] p-10 text-center">
        <CheckCircle2 className="mx-auto size-10 text-[#00a884]" />
        <h2 className="mt-3 text-lg font-semibold text-[#e9edef]">
          Sin pedidos personalizados en revisión
        </h2>
        <p className="mt-1 text-sm text-[#8696a0]">
          Cuando un cliente solicite una vianda o plato fuera de carta, aparecerá acá al instante con alerta sonora.
        </p>
      </section>
    )
  }

  const handleApprove = async (order: KitchenOrder) => {
    const raw = (prices[order.order_id] || "").replace(/\D/g, "")
    const parsedPrice = Number(raw)
    if (!parsedPrice || parsedPrice <= 0) {
      setErrors((prev) => ({
        ...prev,
        [order.order_id]: "Ingresá un precio válido en pesos antes de aprobar.",
      }))
      return
    }

    setBusyId(order.order_id)
    setErrors((prev) => ({ ...prev, [order.order_id]: "" }))
    try {
      await approveSpecialOrder(order.order_id, parsedPrice, notes[order.order_id])
      await onResolved()
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [order.order_id]: err instanceof Error ? err.message : "No se pudo aprobar el pedido",
      }))
    } finally {
      setBusyId(null)
    }
  }

  const handleReject = async (order: KitchenOrder) => {
    setBusyId(order.order_id)
    setErrors((prev) => ({ ...prev, [order.order_id]: "" }))
    try {
      await rejectSpecialOrder(order.order_id, notes[order.order_id])
      await onResolved()
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [order.order_id]: err instanceof Error ? err.message : "No se pudo rechazar el pedido",
      }))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section
      aria-label="Pedidos personalizados pendientes de revisión urgente"
      className="rounded-xl border-2 border-red-500/70 bg-gradient-to-b from-red-950/45 via-[#181519] to-[#111b21] p-5 shadow-[0_0_28px_rgba(239,68,68,0.22)]"
    >
      {/* Encabezado urgente */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-red-500/25 pb-3.5">
        <div className="flex items-center gap-3">
          <span className="relative flex size-3.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-80" />
            <span className="relative inline-flex size-3.5 rounded-full bg-red-500" />
          </span>
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold uppercase tracking-wide text-red-200">
              <Sparkles className="size-4 text-amber-300" />
              Revisión urgente · {orders.length}{" "}
              {orders.length === 1 ? "pedido personalizado" : "pedidos personalizados"}
            </h2>
            <p className="text-xs text-red-200/80">
              El cliente está esperando en el chat en tiempo real. Fijá el precio y aceptá o rechazá ahora.
            </p>
          </div>
        </div>
        <span className="animate-pulse rounded-full border border-red-400/50 bg-red-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-200">
          Acción inmediata
        </span>
      </div>

      {/* Lista de tarjetas urgentes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {orders.map((order) => {
          const isBusy = busyId === order.order_id
          const specialPriceNum = Number((prices[order.order_id] || "").replace(/\D/g, "")) || 0
          const catalogExtras = order.catalog_subtotal_ars || 0
          const estimatedTotal = specialPriceNum + catalogExtras
          const hasAllergies =
            order.allergy_notes && order.allergy_notes.toLowerCase() !== "ninguna"

          return (
            <article
              key={order.order_id}
              className="flex flex-col justify-between rounded-xl border border-amber-400/35 bg-[#0b141a] p-4 shadow-lg"
            >
              <div>
                {/* Cabecera del cliente + tiempo esperando */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-amber-300">
                        {order.order_code}
                      </span>
                      <span className="text-sm font-semibold capitalize text-[#e9edef]">
                        {order.client_name}
                      </span>
                    </div>
                    <p className="text-xs text-[#8696a0]">{order.client_phone}</p>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-red-200">
                    <Clock className="size-3" />
                    {formatElapsed(order.timestamp, nowMs)}
                  </span>
                </div>

                {/* Detalle destacado del pedido personalizado */}
                <div className="mt-3 rounded-lg border border-amber-400/30 bg-amber-500/10 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                    Qué pidió el cliente:
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-[#e9edef]">
                    {order.special_order_description || "Pedido personalizado sin detalle"}
                  </p>

                  {order.items.length > 0 && (
                    <div className="mt-2 border-t border-amber-300/20 pt-2 text-xs text-[#cfd8dc]">
                      <span className="text-[#8696a0]">Extras del catálogo ya sumados: </span>
                      {order.items.map((i) => `${i.quantity}x ${i.product_name}`).join(", ")}{" "}
                      <strong className="font-mono text-[#a3e635]">
                        ({formatArs(catalogExtras)})
                      </strong>
                    </div>
                  )}
                </div>

                {/* Alergias + Entrega */}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium ${
                      order.delivery_mode === "envio"
                        ? "bg-[#53bdeb]/15 text-[#53bdeb]"
                        : "bg-[#a3e635]/15 text-[#a3e635]"
                    }`}
                  >
                    {order.delivery_mode === "envio" ? (
                      <>
                        <Truck className="size-3.5" /> Envío: {order.delivery_address}
                      </>
                    ) : (
                      <>
                        <Store className="size-3.5" /> Retiro en España 187
                      </>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#202c33] px-2 py-1 text-[#cfd8dc]">
                    <Clock className="size-3" /> {order.scheduled_time}
                  </span>
                  {hasAllergies && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-red-400/40 bg-red-500/15 px-2 py-1 font-semibold text-red-200">
                      <AlertTriangle className="size-3.5" /> Alergias: {order.allergy_notes}
                    </span>
                  )}
                </div>
              </div>

              {/* Controles de precio + nota + botones */}
              <div className="mt-4 space-y-2.5 border-t border-white/10 pt-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex h-10 flex-1 items-center gap-1.5 rounded-lg border border-white/15 bg-[#202c33] px-3 focus-within:border-[#a3e635]">
                    <DollarSign className="size-4 text-[#a3e635]" />
                    <input
                      type="number"
                      min={1}
                      step={500}
                      inputMode="numeric"
                      value={prices[order.order_id] ?? ""}
                      onChange={(e) =>
                        setPrices((prev) => ({ ...prev, [order.order_id]: e.target.value }))
                      }
                      placeholder="Precio del plato especial (ARS)"
                      className="w-full bg-transparent font-mono text-sm text-[#e9edef] outline-none placeholder:font-sans placeholder:text-[#8696a0]"
                    />
                  </div>
                  <div className="flex gap-1">
                    {QUICK_PRICES.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setPrices((prev) => ({ ...prev, [order.order_id]: String(preset) }))
                        }
                        className="rounded-md border border-white/10 bg-[#202c33] px-2 py-1.5 font-mono text-[11px] text-[#aebac1] transition-colors hover:border-[#a3e635]/50 hover:text-[#e9edef]"
                      >
                        ${preset / 1000}k
                      </button>
                    ))}
                  </div>
                </div>

                {catalogExtras > 0 && specialPriceNum > 0 && (
                  <p className="text-xs text-[#a3e635]">
                    Total final al cliente (plato especial + extras):{" "}
                    <strong className="font-mono">{formatArs(estimatedTotal)}</strong>
                  </p>
                )}

                <input
                  type="text"
                  value={notes[order.order_id] ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [order.order_id]: e.target.value }))
                  }
                  placeholder="Nota opcional para el cliente (ej: sale en 30 min / motivo de rechazo)"
                  className="h-9 w-full rounded-lg border border-white/10 bg-[#202c33] px-3 text-xs text-[#e9edef] outline-none placeholder:text-[#8696a0] focus:border-white/30"
                />

                {errors[order.order_id] && (
                  <p className="text-xs font-medium text-red-300">{errors[order.order_id]}</p>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleApprove(order)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#00a884] px-3 text-xs font-bold text-[#111b21] transition-colors hover:bg-[#06cf9c] disabled:opacity-60"
                  >
                    {isBusy ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}
                    Aprobar y enviar link
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleReject(order)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/15 px-3 text-xs font-semibold text-red-200 transition-colors hover:bg-red-500/25 disabled:opacity-60"
                  >
                    <XCircle className="size-4" />
                    Rechazar
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}