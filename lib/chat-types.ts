export type ChatButton = {
  id: string
  title: string
}

export type ContactCardData = {
  name: string
  phone: string
  role?: string
  hours?: string
}

export type LocationCardData = {
  name: string
  address: string
  lat: number
  lng: number
}

export type PaymentCardData = {
  orderId: string
  orderCode: string
  totalArs: number
  paymentStatus: "pending_payment" | "paid"
  checkoutPath: string
  checkoutUrl: string
  label: string
}

export type ChatMessage = {
  id: string
  role: "user" | "bot"
  text: string
  createdAt: number
  buttons?: ChatButton[]
  contactCard?: ContactCardData
  locationCard?: LocationCardData
  paymentCard?: PaymentCardData
  isError?: boolean
}

export type TokenUsage = {
  inputTokens: number
  outputTokens: number
  totalTokens: number
  costUsd: number
}

export type BotReply = {
  messages: Omit<ChatMessage, "id" | "createdAt" | "role">[]
  usage: TokenUsage | null
}

export type KitchenStatus = "pendiente" | "en_preparacion" | "listo" | "entregado"

export type KitchenOrderItem = {
  product_id: string
  product_name: string
  category: string
  quantity: number
  unit_price_ars: number
  subtotal_ars: number
  modifications?: string
}

export type KitchenOrder = {
  order_id: string
  order_code: string
  session_id: string
  timestamp: string
  paid_at: string | null
  client_name: string
  client_phone: string
  items: KitchenOrderItem[]
  allergy_notes: string
  delivery_mode: "retiro" | "envio"
  delivery_address: string
  scheduled_time: string
  total_ars: number
  payment_status: "pending_payment" | "paid"
  kitchen_status: KitchenStatus
}

export type ProductionSummaryItem = {
  product_id: string
  product_name: string
  category: string
  total_quantity: number
}

export type OrdersResponse = {
  total: number
  production_summary: ProductionSummaryItem[]
  orders: KitchenOrder[]
}

export type CalendarDayMetric = {
  date: string
  day: number
  orders_count: number
  unpaid_count: number
  rejected_count: number
  total_revenue_ars: number
  total_units: number
  delivery_count: number
  pickup_count: number
  special_orders_count: number
}

export type CalendarReportResponse = {
  year: number
  month: number
  summary: {
    total_orders: number
    total_revenue_ars: number
    total_units: number
    delivery_count: number
    pickup_count: number
    special_orders_count: number
    active_days: number
    avg_orders_per_active_day: number
    avg_ticket_ars: number
  }
  days: CalendarDayMetric[]
}

export type DailyReportResponse = {
  date: string
  summary: {
    total_orders: number
    unpaid_orders: number
    rejected_orders: number
    total_revenue_ars: number
    avg_ticket_ars: number
    total_units: number
    delivery_count: number
    pickup_count: number
    special_orders_count: number
  }
  items_breakdown: {
    product_id: string
    product_name: string
    category: string
    quantity: number
    revenue_ars: number
  }[]
  orders: KitchenOrder[]
}