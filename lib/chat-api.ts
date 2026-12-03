import type {
  BotReply,
  ChatButton,
  ContactCardData,
  LocationCardData,
  TokenUsage,
} from "@/lib/chat-types"

export const API_BASE_URL = "https://cci-srl-back-production.up.railway.app"
export const API_URL = API_BASE_URL.replace(/\/+$/, "")

const SESSION_STORAGE_KEY = "cci-chat-session-id"

// Estimación de respaldo en USD por millón de tokens
const INPUT_PRICE_PER_MILLION = 0.15
const OUTPUT_PRICE_PER_MILLION = 0.6

export const COMPANY = {
  name: "CCI Hormigón Elaborado",
  category: "Planta de Hormigón Elaborado y Servicio de Bombeo",
  hours:
    "Lunes a Viernes de 8 a 12hs y de 15 a 18.30hs. Sábados de 8 a 12Hs. Te responderemos a la brevedad.",
  phoneDisplay: "+54 9 280 455-0318",
  phoneDigits: "5492804550318",
  address: "Puerto Madryn, Chubut",
  lat: -42.7692,
  lng: -65.0385,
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
      "Asesor Comercial - CCI Hormigón Elaborado",
    phone: asString(data.phone) ?? COMPANY.phoneDisplay,
    role:
      asString(data.department) ??
      asString(data.role) ??
      asString(data.title) ??
      "Ventas y Cotizaciones",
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
  if (!text && !buttons && !contactCard && !locationCard) return null
  return { text, buttons, contactCard, locationCard }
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
    throw new Error(`El servidor respondió ${res.status}`)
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