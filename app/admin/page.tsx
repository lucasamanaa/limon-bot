"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  Bell,
  BellRing,
  CalendarDays,
  ChefHat,
  Clock,
  MessageCircle,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Truck,
  Volume2,
  VolumeX,
} from "lucide-react"
import { DailyReportsPanel } from "@/components/admin/daily-reports-panel"
import { SpecialOrdersReview } from "@/components/admin/special-orders-review"
import { BrandLogo } from "@/components/chat/brand-logo"
import {
  API_BASE_URL,
  fetchOrders,
  formatArs,
  updateOrderKitchenStatus,
} from "@/lib/chat-api"
import type {
  KitchenOrder,
  KitchenStatus,
  ProductionSummaryItem,
} from "@/lib/chat-types"

const STATUS_OPTIONS: { value: KitchenStatus; label: string; style: string }[] = [
  { value: "pendiente", label: "🔴 Pendiente", style: "text-[#f1a7a7] border-[#f1a7a7]/30" },
  { value: "en_preparacion", label: "🟡 En preparación", style: "text-[#ffd279] border-[#ffd279]/30" },
  { value: "listo", label: "🔵 Listo / En camino", style: "text-[#53bdeb] border-[#53bdeb]/30" },
  { value: "entregado", label: "🟢 Entregado", style: "text-[#00a884] border-[#00a884]/30" },
]

function playUrgentChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime
    ;[880, 1174.66, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(freq, now + idx * 0.16)
      gain.gain.setValueAtTime(0.18, now + idx * 0.16)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.14)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.16)
      osc.stop(now + idx * 0.16 + 0.15)
    })
  } catch {
    // El navegador bloquea audio si aún no hubo interacción del usuario
  }
}

export default function KitchenDashboard() {
  const [activeTab, setActiveTab] = useState<"cocina" | "revision" | "reportes">("cocina")
  const [orders, setOrders] = useState<KitchenOrder[]>([])
  const [pendingSpecial, setPendingSpecial] = useState<KitchenOrder[]>([])
  const [summary, setSummary] = useState<ProductionSummaryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState("")
  const [includeUnpaid, setIncludeUnpaid] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [liveConnected, setLiveConnected] = useState(false)

  const soundEnabledRef = useRef(soundEnabled)
  useEffect(() => {
    soundEnabledRef.current = soundEnabled
  }, [soundEnabled])

  const loadOrders = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true)
      else setLoading(true)
      try {
        const data = await fetchOrders(includeUnpaid)
        setOrders(data.orders || [])
        setSummary(data.production_summary || [])
        setPendingSpecial(data.pending_special_orders || [])
      } catch (err) {
        console.error("Error al cargar pedidos de cocina:", err)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [includeUnpaid],
  )

  useEffect(() => {
    void loadOrders(false)
  }, [loadOrders])

  // Stream SSE en tiempo real para recibir pedidos personalizados y pagos al instante
  useEffect(() => {
    if (typeof EventSource === "undefined") return
    const es = new EventSource(`${API_BASE_URL}/api/orders/stream`)

    es.onopen = () => setLiveConnected(true)
    es.onerror = () => setLiveConnected(false)

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (!data || !data.type) return
        if (data.type === "connected") {
          setLiveConnected(true)
          return
        }
        if (data.type === "special_order_created") {
          if (soundEnabledRef.current) playUrgentChime()
        }
        void loadOrders(true)
      } catch {
        // Ignorar keep-alive
      }
    }

    return () => {
      es.close()
      setLiveConnected(false)
    }
  }, [loadOrders])

  // Actualizar título de la pestaña del navegador para llamar la atención de Cristian
  useEffect(() => {
    if (pendingSpecial.length > 0) {
      document.title = `🚨 (${pendingSpecial.length}) REVISIÓN URGENTE · Limón y Sal`
    } else {
      document.title = "Panel de Cocina · Limón y Sal Viandas"
    }
    return () => {
      document.title = "Limón y Sal Viandas | Pedidos por WhatsApp"
    }
  }, [pendingSpecial.length])

  const handleStatusChange = async (orderId: string, newStatus: KitchenStatus) => {
    setUpdatingId(orderId)
    try {
      await updateOrderKitchenStatus(orderId, newStatus)
      await loadOrders(true)
    } catch (err) {
      console.error("Error al actualizar estado:", err)
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return orders
    return orders.filter((o) => {
      const itemsText = o.items.map((i) => i.product_name).join(" ").toLowerCase()
      const specialText = (o.special_order_description || "").toLowerCase()
      return (
        o.order_code.toLowerCase().includes(q) ||
        o.client_name.toLowerCase().includes(q) ||
        o.client_phone.toLowerCase().includes(q) ||
        o.delivery_address.toLowerCase().includes(q) ||
        itemsText.includes(q) ||
        specialText.includes(q)
      )
    })
  }, [orders, search])

  const getWhatsAppLink = (order: KitchenOrder) => {
    const cleanPhone = order.client_phone.replace(/\D/g, "")
    const lines = order.items.map(
      (i) => `• ${i.quantity}x ${i.product_name}${i.modifications ? ` (${i.modifications})` : ""}`,
    )
    if (order.is_special_order && order.special_order_description) {
      lines.unshift(`• Especial: ${order.special_order_description}`)
    }

    const text = `¡Hola *${order.client_name}*! Te escribimos de *Limón y Sal Viandas* por tu pedido *${order.order_code}*.

*Detalle confirmado:*
${lines.join("\n")}

• *Modalidad:* ${order.delivery_mode === "envio" ? `Envío a ${order.delivery_address}` : "Retiro en España 187"}
• *Horario:* ${order.scheduled_time}
• *Total:* ${formatArs(order.total_ars)}

¡Ya lo estamos preparando en cocina!`

    return cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`
  }

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const totalUnitsToCook = summary.reduce((acc, item) => acc + item.total_quantity, 0)
  const hasUrgentReviews = pendingSpecial.length > 0

  return (
    <div className="min-h-screen bg-[#0b141a] p-4 text-[#e9edef] md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <div>
              <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold text-[#e9edef]">
                <ChefHat className="size-6 text-[#a3e635]" />
                Panel de Cocina · Limón y Sal
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    liveConnected
                      ? "bg-[#00a884]/15 text-[#00a884]"
                      : "bg-white/5 text-[#8696a0]"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      liveConnected ? "animate-pulse bg-[#00a884]" : "bg-[#8696a0]"
                    }`}
                  />
                  {liveConnected ? "En vivo" : "Reconectando..."}
                </span>
              </h1>
              <p className="mt-0.5 text-sm text-[#8696a0]">
                Pedidos confirmados, revisión urgente de personalizados y reportes diarios (España 187).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Pestañas Cocina / Revisión / Reportes */}
            <div
              role="tablist"
              aria-label="Secciones del panel"
              className="flex h-10 items-center rounded-lg border border-white/10 bg-[#111b21] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "cocina"}
                onClick={() => setActiveTab("cocina")}
                className={`flex h-full items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                  activeTab === "cocina"
                    ? "bg-[#a3e635] text-[#111b21]"
                    : "text-[#aebac1] hover:text-[#e9edef]"
                }`}
              >
                <ChefHat className="size-3.5" />
                Cocina
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "revision"}
                onClick={() => setActiveTab("revision")}
                className={`relative flex h-full items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                  activeTab === "revision"
                    ? hasUrgentReviews
                      ? "bg-red-500 text-white"
                      : "bg-[#a3e635] text-[#111b21]"
                    : hasUrgentReviews
                      ? "bg-red-500/20 text-red-200 hover:bg-red-500/30"
                      : "text-[#aebac1] hover:text-[#e9edef]"
                }`}
              >
                {hasUrgentReviews ? (
                  <BellRing className="size-3.5 animate-bounce" />
                ) : (
                  <Bell className="size-3.5" />
                )}
                Revisión
                {hasUrgentReviews && (
                  <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow">
                    {pendingSpecial.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "reportes"}
                onClick={() => setActiveTab("reportes")}
                className={`flex h-full items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                  activeTab === "reportes"
                    ? "bg-[#a3e635] text-[#111b21]"
                    : "text-[#aebac1] hover:text-[#e9edef]"
                }`}
              >
                <CalendarDays className="size-3.5" />
                Reportes
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? "Silenciar alertas sonoras" : "Activar alertas sonoras"}
              className={`flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                soundEnabled
                  ? "border-white/10 bg-[#202c33] text-[#e9edef] hover:bg-[#2a3942]"
                  : "border-white/5 bg-[#111b21] text-[#8696a0]"
              }`}
            >
              {soundEnabled ? <Volume2 className="size-4 text-[#a3e635]" /> : <VolumeX className="size-4" />}
              <span className="hidden sm:inline">{soundEnabled ? "Sonido" : "Silenciado"}</span>
            </button>

            {activeTab === "cocina" && (
              <>
                <div className="flex h-10 items-center gap-2 rounded-lg bg-[#202c33] px-3 text-[#8696a0]">
                  <Search className="size-4" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar pedido, cliente..."
                    className="w-44 bg-transparent text-sm text-[#e9edef] outline-none placeholder:text-[#8696a0]"
                  />
                </div>

                <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#111b21] px-3 text-xs text-[#aebac1]">
                  <input
                    type="checkbox"
                    checked={includeUnpaid}
                    onChange={(e) => setIncludeUnpaid(e.target.checked)}
                    className="accent-[#a3e635]"
                  />
                  Ver impagos
                </label>

                <button
                  type="button"
                  onClick={() => void loadOrders(true)}
                  disabled={refreshing}
                  className="flex h-10 items-center gap-1.5 rounded-lg bg-[#202c33] px-3.5 text-sm font-medium text-[#e9edef] transition-colors hover:bg-[#2a3942] disabled:opacity-60"
                >
                  <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
                  Actualizar
                </button>
              </>
            )}

            <Link
              href="/"
              className="flex h-10 items-center rounded-lg bg-[#00a884] px-3.5 text-sm font-medium text-[#111b21] transition-colors hover:bg-[#06cf9c]"
            >
              Ir al Chat
            </Link>
          </div>
        </div>

        {/* Banner urgente flotante si Cristian está en Reportes y entra un pedido personalizado */}
        {activeTab === "reportes" && hasUrgentReviews && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-red-500/80 bg-red-950/60 px-5 py-3.5 shadow-[0_0_24px_rgba(239,68,68,0.25)]">
            <div className="flex items-center gap-3">
              <BellRing className="size-5 animate-bounce text-red-300" />
              <p className="text-sm font-semibold text-red-100">
                Tenés {pendingSpecial.length}{" "}
                {pendingSpecial.length === 1
                  ? "pedido personalizado esperando aprobación inmediata"
                  : "pedidos personalizados esperando aprobación inmediata"}
                .
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("revision")}
              className="rounded-lg bg-red-500 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-red-400"
            >
              Revisar ahora
            </button>
          </div>
        )}

        {/* Contenido según pestaña activa */}
        {activeTab === "reportes" ? (
          <DailyReportsPanel />
        ) : activeTab === "revision" ? (
          <SpecialOrdersReview
            orders={pendingSpecial}
            onResolved={() => loadOrders(true)}
            showEmptyState
          />
        ) : (
          <>
            {/* En la pestaña Cocina, los pedidos en Revisión aparecen PRIMERO con urgencia inmediata */}
            {hasUrgentReviews && (
              <SpecialOrdersReview
                orders={pendingSpecial}
                onResolved={() => loadOrders(true)}
              />
            )}

            {/* Resumen de producción del día */}
            <section className="rounded-xl border border-white/10 bg-[#111b21] p-5 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[#e9edef]">
                    Resumen de producción (activos sin entregar)
                  </h2>
                  <p className="text-xs text-[#8696a0]">
                    Cantidad total de cada producto a cocinar o armar de los pedidos pagos en curso.
                  </p>
                </div>
                <span className="rounded-full bg-[#a3e635]/15 px-3 py-1 font-mono text-xs font-semibold text-[#a3e635]">
                  {totalUnitsToCook} {totalUnitsToCook === 1 ? "unidad" : "unidades"} en total
                </span>
              </div>

              {summary.length === 0 ? (
                <p className="rounded-lg bg-[#0b141a] px-4 py-5 text-center text-sm text-[#8696a0]">
                  No hay viandas pendientes de preparación en este momento.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {summary.map((item) => (
                    <div
                      key={item.product_id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#202c33] px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#e9edef]" title={item.product_name}>
                          {item.product_name}
                        </p>
                        <p className="truncate text-[11px] text-[#8696a0]">{item.category}</p>
                      </div>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#0b141a] font-mono text-base font-bold text-[#a3e635]">
                        {item.total_quantity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Tabla de pedidos */}
            {loading ? (
              <div className="flex justify-center py-12 text-[#00a884]">Cargando pedidos...</div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111b21] shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 bg-[#202c33] text-[#8696a0]">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">Pedido / Hora</th>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">Cliente</th>
                        <th className="px-4 py-3 font-medium">Detalle y Notas de Cocina</th>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">Entrega / Horario</th>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">Total</th>
                        <th className="whitespace-nowrap px-4 py-3 font-medium">Estado Cocina</th>
                        <th className="whitespace-nowrap px-4 py-3 text-right font-medium">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredOrders.map((order) => {
                        const statusStyle =
                          STATUS_OPTIONS.find((s) => s.value === order.kitchen_status)?.style ?? ""
                        const hasAllergies =
                          order.allergy_notes &&
                          order.allergy_notes.toLowerCase() !== "ninguna"

                        return (
                          <tr key={order.order_id} className="align-top transition-colors hover:bg-white/5">
                            <td className="whitespace-nowrap px-4 py-3.5">
                              <div className="flex items-center gap-1.5 font-mono font-semibold text-[#a3e635]">
                                {order.order_code}
                                {order.is_special_order && (
                                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-amber-300">
                                    <Sparkles className="size-2.5" /> Especial
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-xs text-[#8696a0]">{formatDate(order.timestamp)}</div>
                              {order.payment_status === "pending_payment" && (
                                <span className="mt-1 inline-block rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                                  Impago
                                </span>
                              )}
                              {order.approval_status === "rejected" && (
                                <span className="mt-1 inline-block rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-medium text-red-300">
                                  Rechazado
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-3.5">
                              <div className="font-medium capitalize text-[#e9edef]">{order.client_name}</div>
                              <div className="text-xs text-[#8696a0]">{order.client_phone}</div>
                            </td>

                            <td className="px-4 py-3.5">
                              {order.is_special_order && order.special_order_description && (
                                <div className="mb-1.5 rounded-md border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-100">
                                  <strong className="text-amber-300">Personalizado:</strong>{" "}
                                  {order.special_order_description}
                                </div>
                              )}
                              <ul className="space-y-1">
                                {order.items.map((item, idx) => (
                                  <li key={`${item.product_id}-${idx}`} className="text-[#e9edef]">
                                    <span className="font-mono font-semibold text-[#00a884]">
                                      {item.quantity}x
                                    </span>{" "}
                                    {item.product_name}
                                    {item.modifications && (
                                      <span className="ml-1.5 rounded bg-[#2a3942] px-1.5 py-0.5 text-xs text-[#ffd279]">
                                        {item.modifications}
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                              {hasAllergies && (
                                <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#f1a7a7]/30 bg-[#f1a7a7]/10 px-2 py-1 text-xs text-[#f1a7a7]">
                                  <AlertTriangle className="size-3.5 shrink-0" />
                                  Alergias: {order.allergy_notes}
                                </div>
                              )}
                            </td>

                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                                  order.delivery_mode === "envio"
                                    ? "bg-[#53bdeb]/15 text-[#53bdeb]"
                                    : "bg-[#a3e635]/15 text-[#a3e635]"
                                }`}
                              >
                                {order.delivery_mode === "envio" ? (
                                  <>
                                    <Truck className="size-3.5" /> Envío
                                  </>
                                ) : (
                                  <>
                                    <Store className="size-3.5" /> Retiro
                                  </>
                                )}
                              </span>
                              <div className="mt-1 text-xs text-[#e9edef]">{order.delivery_address}</div>
                              <div className="mt-0.5 flex items-center gap-1 text-xs text-[#8696a0]">
                                <Clock className="size-3" /> {order.scheduled_time}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3.5 font-mono font-semibold text-[#e9edef]">
                              {formatArs(order.total_ars)}
                            </td>

                            <td className="px-4 py-3.5">
                              <select
                                value={
                                  STATUS_OPTIONS.some((s) => s.value === order.kitchen_status)
                                    ? order.kitchen_status
                                    : "pendiente"
                                }
                                disabled={
                                  updatingId === order.order_id ||
                                  order.approval_status === "rejected"
                                }
                                onChange={(e) =>
                                  void handleStatusChange(
                                    order.order_id,
                                    e.target.value as KitchenStatus,
                                  )
                                }
                                className={`cursor-pointer rounded-md border border-white/10 bg-[#202c33] px-2.5 py-1.5 text-xs font-medium outline-none transition-colors disabled:opacity-50 ${statusStyle}`}
                              >
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3.5 text-right">
                              <a
                                href={getWhatsAppLink(order)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#00a884] px-3.5 py-1.5 text-xs font-medium text-[#111b21] transition-colors hover:bg-[#06cf9c]"
                              >
                                <MessageCircle className="size-4" />
                                WhatsApp
                              </a>
                            </td>
                          </tr>
                        )
                      })}
                      {filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-[#8696a0]">
                            No hay pedidos pagos en cola todavía. Completá un pedido y su pago demo desde el chat para verlo acá.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}