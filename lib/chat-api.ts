import type {
  ApprovalStatus,
  BotReply,
  CalendarReportResponse,
  ChatButton,
  ContactCardData,
  DailyReportResponse,
  KitchenOrder,
  KitchenStatus,
  LocationCardData,
  OrdersResponse,
  PaymentCardData,
  PaymentStatus,
  SpecialOrderCardData,
  TokenUsage,
} from "@/lib/chat-types"

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "")

const SESSION_STORAGE_KEY = "limon-y-sal-session-id"
export const PAYMENT_CHANNEL_NAME = "limon-y-sal-payments"

const INPUT_PRICE_PER_MILLION = 0.15
const OUTPUT_PRICE_PER_MILLION = 0.6

export const COMPANY = {
  name: "Limón y Sal Viandas",
  category: "Viandas caseras, ensaladas, tartas, sándwiches y pastelería",
  hours: "Modo Demo activo: podés encargar para retirar o con envío en cualquier horario.",
  phoneDisplay: "+54 9 280 400-0000",
  phoneDigits: "5492804000000",
  address: "España 187, Puerto Madryn",
  lat: -42.7686,
  lng: -65.0369,
}

export function formatArs(amount: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function getSessionId(): string {
  let id = localStorage.getItem(SESSION_STORAGE_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(SESSION_STORAGE_KEY, id)
  }
  return id
}

export function resetSessionId(): string {
  const id = crypto.randomUUID()
  localStorage.setItem(SESSION_STORAGE_KEY, id)
  return id
}

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function asNumber(value: unknown): number {
  const n = typeof value === "string" ? Number(value) : value
  return typeof n === "number" && Number.isFinite(n) ? n : 0
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined
}

function parseButtons(raw: unknown): ChatButton[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const buttons = raw
    .map((item, index): ChatButton | null => {
      if (typeof item === "string") return { id: item, title: item }
      if (!isRecord(item)) return null
      const title = asString(item.title) ?? asString(item.text) ?? asString(item.label)
      if (!title) return null
      return { id: asString(item.id) ?? asString(item.payload) ?? `${index}-${title}`, title }
    })
    .filter((b): b is ChatButton => b !== null)
  return buttons.length ? buttons : undefined
}

function parseContactCard(raw: unknown): ContactCardData | undefined {
  if (!raw) return undefined
  const data = isRecord(raw) ? raw : {}
  return {
    name:
      asString(data.formatted_name) ??
      asString(data.name) ??
      "Atención al Cliente - Limón y Sal Viandas",
    phone: asString(data.phone) ?? COMPANY.phoneDisplay,
    role:
      asString(data.department) ??
      asString(data.role) ??
      asString(data.title) ??
      "Pedidos y Atención al Cliente",
    hours:
      asString(data.office_hours) ??
      asString(data.hours) ??
      asString(data.schedule) ??
      COMPANY.hours,
  }
}

function parseLocationCard(raw: unknown): LocationCardData | undefined {
  if (!raw) return undefined
  const data = isRecord(raw) ? raw : {}
  const lat = asNumber(data.latitude ?? data.lat)
  const lng = asNumber(data.longitude ?? data.lng ?? data.lon)
  return {
    name: asString(data.name) ?? asString(data.title) ?? COMPANY.name,
    address: asString(data.address) ?? COMPANY.address,
    lat: lat || COMPANY.lat,
    lng: lng || COMPANY.lng,
  }
}

export function parsePaymentCard(raw: unknown): PaymentCardData | undefined {
  if (!isRecord(raw)) return undefined
  const orderId = asString(raw.order_id) ?? asString(raw.orderId)
  if (!orderId) return undefined
  const totalArs = asNumber(raw.total_ars ?? raw.totalArs)
  const orderCode = asString(raw.order_code) ?? asString(raw.orderCode) ?? orderId.slice(0, 6)
  const checkoutPath =
    asString(raw.checkout_path) ?? asString(raw.checkoutPath) ?? `/pago/${orderId}`
  const checkoutUrl = asString(raw.checkout_url) ?? asString(raw.checkoutUrl) ?? checkoutPath
  const rawStatus = asString(raw.payment_status) ?? asString(raw.paymentStatus)
  const paymentStatus: PaymentStatus =
    rawStatus === "paid" || rawStatus === "awaiting_approval" || rawStatus === "cancelled"
      ? rawStatus
      : "pending_payment"

  return {
    orderId,
    orderCode,
    totalArs,
    paymentStatus,
    checkoutPath,
    checkoutUrl,
    label: asString(raw.label) ?? `Pagar ${formatArs(totalArs)} (Demo)`,
  }
}

function parseSpecialOrderCard(raw: unknown): SpecialOrderCardData | undefined {
  if (!isRecord(raw)) return undefined
  const orderId = asString(raw.order_id) ?? asString(raw.orderId)
  if (!orderId) return undefined
  const orderCode = asString(raw.order_code) ?? asString(raw.orderCode) ?? orderId.slice(0, 6)
  const rawApproval = asString(raw.approval_status) ?? asString(raw.approvalStatus)
  const approvalStatus: ApprovalStatus =
    rawApproval === "approved" ||
    rawApproval === "rejected" ||
    rawApproval === "auto_approved"
      ? rawApproval
      : "pending_approval"

  return {
    orderId,
    orderCode,
    approvalStatus,
    description: asString(raw.description) ?? "Pedido personalizado",
    catalogSubtotalArs: asNumber(raw.catalog_subtotal_ars ?? raw.catalogSubtotalArs),
    streamPath:
      asString(raw.stream_path) ?? asString(raw.streamPath) ?? `/api/orders/${orderId}/stream`,
    adminNote: asString(raw.admin_note) ?? asString(raw.adminNote) ?? null,
  }
}

function parseUsage(raw: unknown): TokenUsage | null {
  if (!isRecord(raw)) return null
  const inputTokens = asNumber(
    raw.input_tokens_actual ??
      raw.input_tokens ??
      raw.prompt_tokens ??
      raw.input ??
      raw.inputTokens,
  )
  const outputTokens = asNumber(
    raw.output_tokens_actual ??
      raw.output_tokens ??
      raw.completion_tokens ??
      raw.output ??
      raw.outputTokens,
  )
  const totalTokens =
    asNumber(raw.total_tokens ?? raw.total ?? raw.totalTokens) ||
    inputTokens + outputTokens
  const reportedCost = asNumber(
    raw.request_cost_usd ??
      raw.cost_usd ??
      raw.cost ??
      raw.estimated_cost_usd ??
      raw.costUsd,
  )
  const costUsd =
    reportedCost ||
    (inputTokens * INPUT_PRICE_PER_MILLION + outputTokens * OUTPUT_PRICE_PER_MILLION) /
      1_000_000
  if (!totalTokens && !costUsd) return null
  return { inputTokens, outputTokens, totalTokens, costUsd }
}

function parseMessage(raw: UnknownRecord): BotReply["messages"][number] | null {
  const text =
    asString(raw.reply_text) ??
    asString(raw.reply) ??
    asString(raw.response) ??
    asString(raw.message) ??
    asString(raw.text) ??
    asString(raw.content) ??
    ""
  const buttons = parseButtons(raw.buttons ?? raw.suggested_buttons)
  const contactCard = parseContactCard(raw.contact_card)
  const locationCard = parseLocationCard(raw.location_card)
  const paymentCard = parsePaymentCard(raw.payment_card)
  const specialOrderCard = parseSpecialOrderCard(raw.special_order_card)
  if (!text && !buttons && !contactCard && !locationCard && !paymentCard && !specialOrderCard) {
    return null
  }
  return { text, buttons, contactCard, locationCard, paymentCard, specialOrderCard }
}

export function parseBotReply(data: unknown): BotReply {
  if (!isRecord(data)) {
    return { messages: typeof data === "string" ? [{ text: data }] : [], usage: null }
  }
  const usage = parseUsage(data.telemetry ?? data.usage ?? data.tokens)
  if (Array.isArray(data.messages) && data.messages.length) {
    const messages = data.messages
      .map((m) => (typeof m === "string" ? { text: m } : isRecord(m) ? parseMessage(m) : null))
      .filter((m): m is NonNullable<typeof m> => m !== null)
    return { messages, usage }
  }
  const single = parseMessage(data)
  return { messages: single ? [single] : [], usage }
}

export async function sendChatMessage(params: {
  sessionId: string
  message: string
  buttonId: string | null
}): Promise<BotReply> {
  const res = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session_id: params.sessionId,
      message: params.message,
      button_id: params.buttonId,
    }),
  })
  if (!res.ok) {
    let detail = `El servidor respondió ${res.status}`
    try {
      const errBody = await res.json()
      if (errBody?.detail) detail = `${res.status}: ${errBody.detail}`
    } catch {
      // mantener mensaje por defecto
    }
    throw new Error(detail)
  }
  return parseBotReply(await res.json())
}

export async function resetChatSession(sessionId: string): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/api/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId }),
    })
  } catch {
    // Ignorar error de red al reiniciar localmente
  }
}

export async function fetchOrders(includeUnpaid = false): Promise<OrdersResponse> {
  const res = await fetch(
    `${API_BASE_URL}/api/orders?include_unpaid=${includeUnpaid ? "true" : "false"}`,
    { cache: "no-store" },
  )
  if (!res.ok) throw new Error(`Error al cargar pedidos (${res.status})`)
  return res.json()
}

export async function fetchOrderById(orderId: string): Promise<KitchenOrder> {
  const res = await fetch(`${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}`, {
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`Pedido no encontrado (${res.status})`)
  return res.json()
}

export async function confirmOrderPayment(
  orderId: string,
): Promise<{ status: string; message: string; order: KitchenOrder }> {
  const res = await fetch(
    `${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}/confirm-payment`,
    { method: "POST" },
  )
  if (!res.ok) throw new Error(`No se pudo confirmar el pago (${res.status})`)
  return res.json()
}

export async function updateOrderKitchenStatus(
  orderId: string,
  kitchenStatus: KitchenStatus,
): Promise<KitchenOrder> {
  const res = await fetch(
    `${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kitchen_status: kitchenStatus }),
    },
  )
  if (!res.ok) throw new Error(`No se pudo actualizar el estado (${res.status})`)
  return res.json()
}

export async function approveSpecialOrder(
  orderId: string,
  specialPriceArs: number,
  adminNote?: string,
): Promise<{ status: string; order: KitchenOrder; payment_card: unknown }> {
  const res = await fetch(
    `${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}/approve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        special_price_ars: specialPriceArs,
        admin_note: adminNote?.trim() || null,
      }),
    },
  )
  if (!res.ok) {
    let detail = `Error al aprobar pedido (${res.status})`
    try {
      const body = await res.json()
      if (body?.detail) detail = String(body.detail)
    } catch {
      // ignorar
    }
    throw new Error(detail)
  }
  return res.json()
}

export async function rejectSpecialOrder(
  orderId: string,
  adminNote?: string,
): Promise<{ status: string; order: KitchenOrder }> {
  const res = await fetch(
    `${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}/reject`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        admin_note: adminNote?.trim() || null,
      }),
    },
  )
  if (!res.ok) throw new Error(`Error al rechazar pedido (${res.status})`)
  return res.json()
}

export async function fetchCalendarReport(
  year: number,
  month: number,
): Promise<CalendarReportResponse> {
  const res = await fetch(
    `${API_BASE_URL}/api/reports/calendar?year=${year}&month=${month}`,
    { cache: "no-store" },
  )
  if (!res.ok) throw new Error(`Error cargando calendario (${res.status})`)
  return res.json()
}

export async function fetchDailyReport(date: string): Promise<DailyReportResponse> {
  const res = await fetch(
    `${API_BASE_URL}/api/reports/daily?date=${encodeURIComponent(date)}`,
    { cache: "no-store" },
  )
  if (!res.ok) throw new Error(`Error cargando reporte diario (${res.status})`)
  return res.json()
}