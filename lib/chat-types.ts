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

export type ChatMessage = {
  id: string
  role: "user" | "bot"
  text: string
  createdAt: number
  buttons?: ChatButton[]
  contactCard?: ContactCardData
  locationCard?: LocationCardData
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
