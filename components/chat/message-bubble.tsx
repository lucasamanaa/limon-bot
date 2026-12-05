import { AlertCircle } from "lucide-react"
import type { ChatButton, ChatMessage } from "@/lib/chat-types"
import { cn } from "@/lib/utils"
import { ContactCard } from "./contact-card"
import { LocationCard } from "./location-card"
import { PaymentCard } from "./payment-card"
import { RichText } from "./rich-text"
import { SpecialOrderCard } from "./special-order-card"

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

function DoubleCheck() {
  return (
    <svg viewBox="0 0 18 11" className="h-[11px] w-[16px] text-[#53bdeb]" aria-label="Leído" role="img">
      <path
        d="M1 6.2 3.9 9 10.5 1.5M7.6 8.1 8.6 9 15.5 1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BubbleTail({ side, color }: { side: "left" | "right"; color: string }) {
  return (
    <svg
      viewBox="0 0 8 13"
      aria-hidden="true"
      className={cn("absolute top-0 h-[13px] w-2", side === "left" ? "-left-2" : "-right-2")}
      style={{ color }}
    >
      {side === "left" ? (
        <path fill="currentColor" d="M1.533 3.568 8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
      ) : (
        <path fill="currentColor" d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" />
      )}
    </svg>
  )
}

type MessageBubbleProps = {
  message: ChatMessage
  showTail: boolean
  disabled: boolean
  onButtonClick: (button: ChatButton) => void
}

export function MessageBubble({ message, showTail, disabled, onButtonClick }: MessageBubbleProps) {
  const isUser = message.role === "user"
  const bg = isUser ? "#005c4b" : "#202c33"
  const hasCard = Boolean(
  message.contactCard ||
    message.locationCard ||
    message.paymentCard ||
    message.specialOrderCard,
)

  return (
    <div
      className={cn(
        "flex w-full px-[4%] md:px-[7%]",
        isUser ? "justify-end" : "justify-start",
        showTail ? "mt-3" : "mt-0.5",
      )}
    >
      <div className="flex max-w-[85%] flex-col gap-0.5 sm:max-w-[65%]">
        <div
          className={cn(
            "relative rounded-lg px-2 pt-1.5 pb-2 text-[14.2px] leading-[19px] text-[#e9edef] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]",
            showTail && (isUser ? "rounded-tr-none" : "rounded-tl-none"),
          )}
          style={{ backgroundColor: bg }}
        >
          {showTail && <BubbleTail side={isUser ? "right" : "left"} color={bg} />}

          {hasCard && (
            <div className="mb-1.5 flex flex-col gap-1.5">
              {message.contactCard && <ContactCard contact={message.contactCard} />}
              {message.locationCard && <LocationCard location={message.locationCard} />}
              {message.specialOrderCard && <SpecialOrderCard card={message.specialOrderCard} />}
              {message.paymentCard && <PaymentCard payment={message.paymentCard} />}
            </div>
          )}

          {message.text && (
            <div className={cn("px-1", message.isError && "flex gap-2 text-[#f1a7a7]")}>
              {message.isError && <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
              <RichText text={message.text} />
            </div>
          )}

          <span
            className={cn(
              "float-right -mb-1 ml-3 mt-1 flex items-center gap-1 text-[11px] leading-none text-[#ffffff99]",
              !message.text && "mt-0",
            )}
          >
            <time dateTime={new Date(message.createdAt).toISOString()}>{formatTime(message.createdAt)}</time>
            {isUser && <DoubleCheck />}
          </span>
          <div className="clear-both" />
        </div>

        {!isUser && message.buttons && message.buttons.length > 0 && (
          <div className="flex flex-col gap-0.5">
            {message.buttons.map((button) => (
              <button
                key={button.id}
                type="button"
                disabled={disabled}
                onClick={() => onButtonClick(button)}
                className="rounded-lg border border-white/5 bg-[#233138] px-4 py-2.5 text-center text-sm font-medium text-[#53bdeb] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] transition-colors hover:bg-[#2a3c44] focus-visible:outline-2 focus-visible:outline-[#00a884] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {button.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function TypingBubble() {
  return (
    <div className="mt-3 flex w-full justify-start px-[4%] md:px-[7%]" aria-live="polite">
      <div className="relative rounded-lg rounded-tl-none bg-[#202c33] px-4 py-3">
        <BubbleTail side="left" color="#202c33" />
        <span className="sr-only">Limón y Sal Viandas está escribiendo</span>
        <div className="flex items-center gap-1" aria-hidden="true">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="size-2 animate-bounce rounded-full bg-[#8696a0]"
              style={{ animationDelay: `${delay}ms`, animationDuration: "1s" }}
            />
          ))}
        </div>
      </div>
    </div>
  )
} 