"use client"

import { useEffect, useState } from "react"
import { MessageCircle, Search, Clock, CheckCircle2, AlertCircle } from "lucide-react"

// Tipos basados en tu JSON del backend
type OrderLead = {
  session_id: string
  timestamp: string
  client_name: string
  work_type: string
  recommended_concrete: string
  dimensions: string
  calculated_volume_m3: number | null
  requires_pump: boolean
  work_location: string
  status?: "sin_atender" | "contactado" | "entregado" // Nuevo campo virtual
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<OrderLead[]>([])
  const [loading, setLoading] = useState(true)

  // Cargar los pedidos desde el backend de Railway
  useEffect(() => {
    fetch("https://cci-srl-back-production.up.railway.app/api/orders")
      .then((res) => res.json())
      .then((data) => {
        // Inicializamos todos los pedidos como "sin_atender" por defecto para la demo
        const mappedOrders = data.orders.map((o: OrderLead) => ({
          ...o,
          status: o.status || "sin_atender",
        }))
        // Ordenar del más reciente al más antiguo
        const sorted = mappedOrders.sort((a: OrderLead, b: OrderLead) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        setOrders(sorted)
        setLoading(false)
      })
      .catch((err) => {
        console.error("Error al cargar los pedidos:", err)
        setLoading(false)
      })
  }, [])

  // Actualizar el estado visualmente (Para guardarlo definitivo, necesitarías un POST a tu backend)
  const updateStatus = (sessionId: string, newStatus: OrderLead["status"]) => {
    setOrders((prev) =>
      prev.map((o) => (o.session_id === sessionId ? { ...o, status: newStatus } : o))
    )
  }

  // Generar link de WhatsApp con el mensaje prearmado
  const getWhatsAppLink = (order: OrderLead) => {
    const text = `¡Hola, *${order.client_name}*! Soy Mariano, asesor comercial de *CCI Hormigón Elaborado*.

Me llega el registro de que estuviste charlando con nuestro asistente virtual y dejaste armado un pedido para tu obra en *${order.work_location}*.

*Resumen de tu solicitud:*
• *Tipo de obra:* ${order.work_type}
• *Volumen calculado:* ${order.calculated_volume_m3 ? order.calculated_volume_m3 + " m³" : "A definir"}
• *Hormigón sugerido:* ${order.recommended_concrete}
• *Servicio de Bomba:* ${order.requires_pump ? "Sí" : "No"}

Teniendo en cuenta la lista de precios, te preparo la cotización final. ¿Tenías pensado abonar en efectivo, transferencia o tarjeta? Quedo a tu disposición para confirmar los detalles.`

    return `https://wa.me/5492804550318?text=${encodeURIComponent(text)}`
  }

  // Formatear fecha
  const formatDate = (isoString: string) => {
    const d = new Date(isoString)
    return d.toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="min-h-screen bg-[#0b141a] p-4 text-[#e9edef] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#e9edef]">Cola de Pedidos CRM</h1>
            <p className="mt-1 text-sm text-[#8696a0]">
              Gestión de clientes capturados por el asistente virtual.
            </p>
          </div>
          <div className="flex h-10 items-center gap-2 rounded-lg bg-[#202c33] px-3 text-[#8696a0]">
            <Search className="size-4" />
            <input
              type="text"
              placeholder="Buscar cliente..."
              className="bg-transparent text-sm outline-none placeholder:text-[#8696a0]"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex py-10 justify-center text-[#00a884]">Cargando pedidos...</div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111b21] shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-[#202c33] text-[#8696a0]">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">Fecha</th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">Cliente</th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">Obra / Zona</th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">Volumen</th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">Hormigón</th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">Bomba</th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">Estado</th>
                    <th className="whitespace-nowrap px-4 py-3 font-medium text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {orders.map((order) => (
                    <tr key={order.session_id} className="transition-colors hover:bg-white/5">
                      <td className="whitespace-nowrap px-4 py-3 text-[#8696a0]">
                        {formatDate(order.timestamp)}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#e9edef] capitalize">
                        {order.client_name}
                      </td>
                      <td className="px-4 py-3">
                        <div className="capitalize text-[#e9edef]">{order.work_type}</div>
                        <div className="text-xs text-[#8696a0] capitalize">{order.work_location}</div>
                      </td>
                      <td className="px-4 py-3 text-[#e9edef] font-mono">
                        {order.calculated_volume_m3 ? `${order.calculated_volume_m3} m³` : "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-md bg-[#2a3942] px-2 py-1 text-xs font-medium text-[#53bdeb]">
                          {order.recommended_concrete}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {order.requires_pump ? (
                          <span className="inline-flex items-center rounded-md bg-[#005c4b]/30 px-2 py-1 text-xs font-medium text-[#00a884]">
                            Sí
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-md bg-white/5 px-2 py-1 text-xs font-medium text-[#8696a0]">
                            No
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.session_id, e.target.value as any)}
                          className={`rounded-md border border-white/10 bg-[#202c33] px-2 py-1.5 text-xs font-medium outline-none transition-colors cursor-pointer
                            ${order.status === "sin_atender" ? "text-[#f1a7a7] border-[#f1a7a7]/30" : ""}
                            ${order.status === "contactado" ? "text-[#ffd279] border-[#ffd279]/30" : ""}
                            ${order.status === "entregado" ? "text-[#00a884] border-[#00a884]/30" : ""}
                          `}
                        >
                          <option value="sin_atender">🔴 Sin atender</option>
                          <option value="contactado">🟡 Contactado</option>
                          <option value="entregado">🟢 Entregado / Cerrado</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <a
                          href={getWhatsAppLink(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#00a884] px-4 py-1.5 text-xs font-medium text-[#111b21] transition-colors hover:bg-[#06cf9c]"
                        >
                          <MessageCircle className="size-4" />
                          Contactar
                        </a>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && !loading && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-[#8696a0]">
                        No hay pedidos en cola todavía.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}