"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  AlertCircle,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react"
import { BrandLogo } from "@/components/chat/brand-logo"
import {
  confirmOrderPayment,
  fetchOrderById,
  formatArs,
  PAYMENT_CHANNEL_NAME,
} from "@/lib/chat-api"
import type { KitchenOrder } from "@/lib/chat-types"

export default function SimulatedPaymentPage() {
  const params = useParams<{ orderId: string }>()
  const orderId = params?.orderId

  const [order, setOrder] = useState<KitchenOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) return
    fetchOrderById(orderId)
      .then((data) => {
        setOrder(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "No se pudo cargar el pedido")
        setLoading(false)
      })
  }, [orderId])

  const handleConfirmPayment = async () => {
    if (!order || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await confirmOrderPayment(order.order_id)
      setOrder(res.order)

      const payload = {
        type: "PAYMENT_CONFIRMED",
        orderId: res.order.order_id,
        orderCode: res.order.order_code,
        totalArs: res.order.total_ars,
        sessionId: res.order.session_id,
        ts: Date.now(),
      }

      // Avisar al chat por BroadcastChannel + localStorage (respaldo)
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel(PAYMENT_CHANNEL_NAME)
        channel.postMessage(payload)
        channel.close()
      }
      try {
        localStorage.setItem("limon-y-sal-last-paid", JSON.stringify(payload))
      } catch {
        // Ignorar si el navegador restringe storage
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al confirmar el pago")
    } finally {
      setSubmitting(false)
    }
  }

  const isPaid = order?.payment_status === "paid"

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#0b141a] p-4 text-[#e9edef]">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#111b21] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#202c33] px-6 py-4">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <div>
              <h1 className="text-base font-semibold text-[#e9edef]">Limón y Sal Viandas</h1>
              <p className="text-xs text-[#8696a0]">Pasarela de pago · Modo Prueba</p>
            </div>
          </div>
          <span className="rounded-full border border-[#a3e635]/40 bg-[#a3e635]/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#a3e635]">
            Demo
          </span>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center gap-3 py-12 text-[#8696a0]">
              <Loader2 className="size-8 animate-spin text-[#00a884]" />
              <p className="text-sm">Cargando resumen de tu pedido...</p>
            </div>
          ) : error && !order ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <AlertCircle className="size-10 text-[#f1a7a7]" />
              <p className="text-base font-medium text-[#e9edef]">No encontramos este link de pago</p>
              <p className="text-sm text-[#8696a0]">{error}</p>
            </div>
          ) : order ? (
            <>
              {isPaid ? (
                <div className="mb-6 rounded-xl border border-[#00a884]/40 bg-[#005c4b]/25 p-5 text-center">
                  <CheckCircle2 className="mx-auto size-12 text-[#00a884]" />
                  <h2 className="mt-3 text-xl font-semibold text-[#e9edef]">
                    ¡Pago aprobado!
                  </h2>
                  <p className="mt-1.5 text-sm text-[#aebac1]">
                    El pedido <strong className="text-[#e9edef]">{order.order_code}</strong> ya ingresó
                    al tablero de cocina y se confirmó en tu chat.
                  </p>
                </div>
              ) : (
                <div className="mb-5 rounded-xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
                  <strong>Simulación de pago:</strong> al apretar <em>Pagar</em> abajo, se acredita el pago
                  de prueba, el chat lo corrobora automáticamente y el pedido entra a cocina.
                </div>
              )}

              <div className="rounded-xl border border-white/10 bg-[#0b141a] p-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <p className="text-xs text-[#8696a0]">Pedido</p>
                    <p className="font-mono text-base font-semibold text-[#a3e635]">{order.order_code}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#8696a0]">Cliente</p>
                    <p className="text-sm font-medium text-[#e9edef]">{order.client_name}</p>
                    <p className="text-xs text-[#8696a0]">{order.client_phone}</p>
                  </div>
                </div>

                <ul className="divide-y divide-white/5 py-2">
                  {order.is_special_order && order.special_order_description && (
                    <li className="flex items-start justify-between gap-3 py-2.5 text-sm">
                      <div>
                        <p className="font-medium text-amber-200">
                          Pedido personalizado: {order.special_order_description}
                        </p>
                        {order.admin_note && (
                          <p className="mt-0.5 text-xs text-[#ffd279]">
                            Cocina: {order.admin_note}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-[#e9edef]">
                        {formatArs(order.special_price_ars ?? order.total_ars)}
                      </span>
                    </li>
                  )}
                  {order.items.map((item, idx) => (
                    <li key={`${item.product_id}-${idx}`} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                      <div>
                        <p className="font-medium text-[#e9edef]">
                          {item.quantity}x {item.product_name}
                        </p>
                        {item.modifications && (
                          <p className="mt-0.5 text-xs text-[#ffd279]">Nota: {item.modifications}</p>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-[#e9edef]">
                        {formatArs(item.subtotal_ars)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-1.5 border-t border-white/5 pt-3 text-xs text-[#8696a0]">
                  <p className="flex items-center gap-2">
                    {order.delivery_mode === "envio" ? (
                      <Truck className="size-3.5 text-[#53bdeb]" />
                    ) : (
                      <Store className="size-3.5 text-[#a3e635]" />
                    )}
                    <span>
                      <strong className="text-[#e9edef]">
                        {order.delivery_mode === "envio" ? "Envío a domicilio:" : "Retiro en local:"}
                      </strong>{" "}
                      {order.delivery_address}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="size-3.5 text-[#8696a0]" />
                    <span>
                      <strong className="text-[#e9edef]">Horario:</strong> {order.scheduled_time}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="size-3.5 text-[#8696a0]" />
                    <span>
                      <strong className="text-[#e9edef]">Alergias / restricciones:</strong>{" "}
                      {order.allergy_notes}
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-sm font-medium text-[#8696a0]">Total a abonar</span>
                  <span className="font-mono text-2xl font-bold text-[#00a884]">
                    {formatArs(order.total_ars)}
                  </span>
                </div>
              </div>

              {error && <p className="mt-3 text-center text-xs text-[#f1a7a7]">{error}</p>}

              <div className="mt-6 flex flex-col gap-2.5">
                {!isPaid ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmPayment}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00a884] px-5 py-3.5 text-sm font-semibold text-[#111b21] transition-colors hover:bg-[#06cf9c] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Procesando pago...
                      </>
                    ) : (
                      <>
                        <CreditCard className="size-4" />
                        Pagar {formatArs(order.total_ars)} (Demo)
                      </>
                    )}
                  </button>
                ) : (
                  <>
                    <Link
                      href="/admin"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#a3e635] px-5 py-3 text-sm font-semibold text-[#111b21] transition-colors hover:bg-[#bef264]"
                    >
                      <ChefHat className="size-4" />
                      Ver pedido en el Panel de Cocina
                    </Link>
                    <button
                      type="button"
                      onClick={() => window.close()}
                      className="w-full rounded-xl border border-white/10 bg-[#202c33] px-5 py-2.5 text-sm font-medium text-[#e9edef] transition-colors hover:bg-[#2a3942]"
                    >
                      Volver al chat (cerrar pestaña)
                    </button>
                  </>
                )}
              </div>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#8696a0]">
                <ShieldCheck className="size-3.5 text-[#00a884]" />
                No se realizan cargos reales en esta demostración.
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}