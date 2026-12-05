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

export type PaymentStatus = "awaiting_approval" | "pending_payment" | "paid" | "cancelled"
export type ApprovalStatus = "auto_approved" | "pending_approval" | "approved" | "rejected"

export type PaymentCardData = {
  orderId: string
  orderCode: string
  totalArs: number
  paymentStatus: PaymentStatus
  checkoutPath: string
  checkoutUrl: string
  label: string
}

export type SpecialOrderCardData = {
  orderId: string
  orderCode: string
  approvalStatus: ApprovalStatus
  description: string
  catalogSubtotalArs: number
  streamPath: string
  adminNote?: string | null
  finalTotalArs?: number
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
  specialOrderCard?: SpecialOrderCardData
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

export type KitchenStatus =
  | "pendiente_aprobacion"
  | "pendiente"
  | "en_preparacion"
  | "listo"
  | "entregado"
  | "rechazado"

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
  is_special_order?: boolean
  special_order_description?: string
  special_price_ars?: number | null
  catalog_subtotal_ars?: number
  approval_status?: ApprovalStatus
  admin_note?: string | null
  allergy_notes: string
  delivery_mode: "retiro" | "envio"
  delivery_address: string
  scheduled_time: string
  total_ars: number
  payment_status: PaymentStatus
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
  pending_special_orders: KitchenOrder[]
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