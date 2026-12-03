import { Clock, MessageSquareText, Phone, UserRound } from "lucide-react"
import type { ContactCardData } from "@/lib/chat-types"

export function ContactCard({ contact }: { contact: ContactCardData }) {
  const digits = contact.phone.replace(/\D/g, "")

  return (
    <div className="w-[17rem] max-w-full overflow-hidden rounded-md bg-black/15">
      <div className="flex items-center gap-3 p-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#6b7c85]">
          <UserRound className="size-6 text-[#cfd8dc]" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium text-[#e9edef]">{contact.name}</p>
          {contact.role && <p className="truncate text-xs text-[#8696a0]">{contact.role}</p>}
          <p className="text-sm text-[#e9edef]">{contact.phone}</p>
        </div>
      </div>
      {contact.hours && (
        <div className="flex gap-2 border-t border-white/5 px-3 py-2 text-xs leading-relaxed text-[#8696a0]">
          <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{contact.hours}</span>
        </div>
      )}
      <div className="grid grid-cols-2 border-t border-white/10 text-sm font-medium text-[#53bdeb]">
        <a
          href={`https://wa.me/${digits}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 py-2.5 transition-colors hover:bg-white/5"
        >
          <MessageSquareText className="size-4" aria-hidden="true" />
          Mensaje
        </a>
        <a
          href={`tel:+${digits}`}
          className="flex items-center justify-center gap-1.5 border-l border-white/10 py-2.5 transition-colors hover:bg-white/5"
        >
          <Phone className="size-4" aria-hidden="true" />
          Llamar
        </a>
      </div>
    </div>
  )
}
