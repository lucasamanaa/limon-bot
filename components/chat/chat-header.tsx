import { MoreVertical, Phone, Search, Video } from "lucide-react"
import { CciLogo } from "./cci-logo"
import { COMPANY } from "@/lib/chat-api"
import { cn } from "@/lib/utils"
import { VerifiedBadge } from "./verified-badge"

type ChatHeaderProps = {
  isTyping: boolean
  onOpenInfo: () => void
}

export function ChatHeader({ isTyping, onOpenInfo }: ChatHeaderProps) {
  return (
    <header className="z-10 flex h-[59px] shrink-0 items-center gap-2 bg-[#202c33] px-4">
      <button
        type="button"
        onClick={onOpenInfo}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md py-1 text-left focus-visible:outline-2 focus-visible:outline-[#00a884]"
        aria-label={`Ver información de ${COMPANY.name}`}
      >
        <CciLogo />
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <h1 className="truncate text-base font-normal text-[#e9edef]">{COMPANY.name}</h1>
            <VerifiedBadge />
          </div>
          <p
            className={cn("truncate text-[13px] leading-5", isTyping ? "animate-pulse text-[#00a884]" : "text-[#8696a0]")}
            aria-live="polite"
          >
            {isTyping ? "escribiendo..." : "Cuenta de empresa • en línea"}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-1 text-[#aebac1]">
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className="hidden size-10 cursor-default items-center justify-center rounded-full sm:flex"
        >
          <Video className="size-5" />
        </button>
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className="hidden size-10 cursor-default items-center justify-center rounded-full sm:flex"
        >
          <Phone className="size-5" />
        </button>
        <button
          type="button"
          onClick={onOpenInfo}
          className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          aria-label="Información de la empresa"
        >
          <Search className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onOpenInfo}
          className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          aria-label="Más opciones"
        >
          <MoreVertical className="size-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
