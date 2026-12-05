"use client"

import { useEffect, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight, ShoppingBag, Store, Truck } from "lucide-react"
import { fetchCalendarReport, fetchDailyReport, formatArs } from "@/lib/chat-api"
import type { CalendarReportResponse, DailyReportResponse } from "@/lib/chat-types"

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
]
const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

function getTodayArString() {
  const now = new Date()
  const ar = new Date(now.getTime() - 3 * 60 * 60 * 1000)
  return ar.toISOString().slice(0, 10)
}

export function DailyReportsPanel() {
  const todayStr = getTodayArString()
  const [year, setYear] = useState(() => Number(todayStr.slice(0, 4)))
  const [month, setMonth] = useState(() => Number(todayStr.slice(5, 7)))
  const [selectedDate, setSelectedDate] = useState<string>(todayStr)

  const [calendarData, setCalendarData] = useState<CalendarReportResponse | null>(null)
  const [dailyData, setDailyData] = useState<DailyReportResponse | null>(null)
  const [loadingCal, setLoadingCal] = useState(true)
  const [loadingDay, setLoadingDay] = useState(true)

  useEffect(() => {
    setLoadingCal(true)
    fetchCalendarReport(year, month)
      .then((res) => setCalendarData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoadingCal(false))
  }, [year, month])

  useEffect(() => {
    setLoadingDay(true)
    fetchDailyReport(selectedDate)
      .then((res) => setDailyData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoadingDay(false))
  }, [selectedDate])

  const changeMonth = (delta: number) => {
    const next = new Date(year, month - 1 + delta, 1)
    setYear(next.getFullYear())
    setMonth(next.getMonth() + 1)
  }

  // Offset para arrancar el calendario en lunes (0 = lun ... 6 = dom)
  const firstDayOfWeek = (new Date(year, month - 1, 1).getDay() + 6) % 7

  return (
    <div className="space-y-6">
      {/* KPIs del mes */}
      {calendarData && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#111b21] p-4">
            <p className="text-xs text-[#8696a0]">Pedidos del mes</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#a3e635]">
              {calendarData.summary.total_orders}
            </p>
            <p className="mt-0.5 text-[11px] text-[#8696a0]">
              Prom. {calendarData.summary.avg_orders_per_active_day}/día activo
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111b21] p-4">
            <p className="text-xs text-[#8696a0]">Facturación mensual</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#00a884]">
              {formatArs(calendarData.summary.total_revenue_ars)}
            </p>
            <p className="mt-0.5 text-[11px] text-[#8696a0]">
              Ticket prom. {formatArs(calendarData.summary.avg_ticket_ars)}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111b21] p-4">
            <p className="text-xs text-[#8696a0]">Unidades vendidas</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#e9edef]">
              {calendarData.summary.total_units}
            </p>
            <p className="mt-0.5 text-[11px] text-[#8696a0]">
              {calendarData.summary.special_orders_count} especiales
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111b21] p-4">
            <p className="text-xs text-[#8696a0]">Envío vs. Retiro</p>
            <div className="mt-2 flex items-center gap-3 font-mono text-sm">
              <span className="flex items-center gap-1 text-[#53bdeb]">
                <Truck className="size-4" /> {calendarData.summary.delivery_count}
              </span>
              <span className="flex items-center gap-1 text-[#a3e635]">
                <Store className="size-4" /> {calendarData.summary.pickup_count}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Calendario mensual */}
        <section className="rounded-xl border border-white/10 bg-[#111b21] p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#e9edef]">
              <CalendarDays className="size-5 text-[#a3e635]" />
              {MONTH_NAMES[month - 1]} {year}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="flex size-8 items-center justify-center rounded-lg bg-[#202c33] text-[#e9edef] hover:bg-[#2a3942]"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="flex size-8 items-center justify-center rounded-lg bg-[#202c33] text-[#e9edef] hover:bg-[#2a3942]"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-[#8696a0]">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {loadingCal ? (
            <p className="py-12 text-center text-sm text-[#8696a0]">Cargando métricas...</p>
          ) : (
            <div className="mt-1 grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-16 rounded-lg bg-[#0b141a]/40" />
              ))}
              {calendarData?.days.map((d) => {
                const isSelected = d.date === selectedDate
                const isToday = d.date === todayStr
                const hasOrders = d.orders_count > 0

                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setSelectedDate(d.date)}
                    className={`flex h-16 flex-col items-start justify-between rounded-lg border p-2 text-left transition-colors ${
                      isSelected
                        ? "border-[#a3e635] bg-[#a3e635]/15"
                        : hasOrders
                          ? "border-[#00a884]/30 bg-[#202c33] hover:bg-[#2a3942]"
                          : "border-white/5 bg-[#0b141a] hover:bg-[#182229]"
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold ${
                        isToday ? "text-[#a3e635]" : "text-[#aebac1]"
                      }`}
                    >
                      {d.day}
                    </span>
                    {hasOrders ? (
                      <div className="w-full">
                        <span className="inline-block rounded bg-[#00a884]/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#00a884]">
                          {d.orders_count} {d.orders_count === 1 ? "ped." : "peds."}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-[#54656f]">0</span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </section>

        {/* Reporte detallado del día seleccionado */}
        <section className="rounded-xl border border-white/10 bg-[#111b21] p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[#e9edef]">
                <ShoppingBag className="size-4 text-[#00a884]" />
                Reporte del {selectedDate}
              </h2>
              <p className="text-xs text-[#8696a0]">Desglose de pedidos y platos del día</p>
            </div>
            {dailyData && (
              <span className="font-mono text-lg font-bold text-[#00a884]">
                {formatArs(dailyData.summary.total_revenue_ars)}
              </span>
            )}
          </div>

          {loadingDay ? (
            <p className="py-10 text-center text-sm text-[#8696a0]">Cargando día...</p>
          ) : !dailyData || dailyData.summary.total_orders === 0 ? (
            <p className="rounded-lg bg-[#0b141a] px-4 py-8 text-center text-sm text-[#8696a0]">
              No hubo pedidos confirmados el {selectedDate}.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[#202c33] p-2.5">
                  <p className="text-[11px] text-[#8696a0]">Pedidos</p>
                  <p className="font-mono text-lg font-bold text-[#a3e635]">
                    {dailyData.summary.total_orders}
                  </p>
                </div>
                <div className="rounded-lg bg-[#202c33] p-2.5">
                  <p className="text-[11px] text-[#8696a0]">Unidades</p>
                  <p className="font-mono text-lg font-bold text-[#e9edef]">
                    {dailyData.summary.total_units}
                  </p>
                </div>
                <div className="rounded-lg bg-[#202c33] p-2.5">
                  <p className="text-[11px] text-[#8696a0]">Envío / Ret.</p>
                  <p className="font-mono text-sm font-semibold text-[#53bdeb]">
                    {dailyData.summary.delivery_count} / {dailyData.summary.pickup_count}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8696a0]">
                  Productos vendidos
                </h3>
                <ul className="divide-y divide-white/5 rounded-lg bg-[#0b141a] px-3">
                  {dailyData.items_breakdown.map((item) => (
                    <li
                      key={item.product_id}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <span className="truncate text-[#e9edef]">
                        <strong className="font-mono text-[#a3e635]">{item.quantity}x</strong>{" "}
                        {item.product_name}
                      </span>
                      <span className="shrink-0 font-mono text-[#8696a0]">
                        {formatArs(item.revenue_ars)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}