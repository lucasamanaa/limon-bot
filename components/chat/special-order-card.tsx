import { CheckCircle2, Clock, Sparkles, XCircle } from "lucide-react"
import { formatArs } from "@/lib/chat-api"
import type { SpecialOrderCardData } from "@/lib/chat-types"

export function SpecialOrderCard({ card }: { card: SpecialOrderCardData }) {
  const isPending = card.approvalStatus === "pending_approval"
  const isApproved = card.approvalStatus === "approved"
  const isRejected = card.approvalStatus === "rejected"

  return (
    <div
      className={`w-[18.5rem] max-w-full overflow-hidden rounded-md border bg-black/25 ${
        isPending
          ? "border-amber-400/50"
          : isApproved
            ? "border-[#00a884]/50"
            : "border-red-400/50"
      }`}
    >
      <div className="flex items-center gap-3 p-3">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
            isPending
              ? "bg-amber-400/20 text-amber-300"
              : isApproved
                ? "bg-[#00a884]/20 text-[#00a884]"
                : "bg-red-500/20 text-red-300"
          }`}
        >
          {isPending && <Clock className="size-5 animate-pulse" aria-hidden="true" />}
          {isApproved && <CheckCircle2 className="size-5" aria-hidden="true" />}
          {isRejected && <XCircle className="size-5" aria-hidden="true" />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
            <Sparkles className="size-3" aria-hidden="true" />
            Pedido personalizado · {card.orderCode}
          </p>
          <p className="mt-0.5 text-xs font-medium text-[#e9edef]">
            {isPending && "En revisión por cocina (Cristian)..."}
            {isApproved &&
              `Aprobado · Total ${card.finalTotalArs ? formatArs(card.finalTotalArs) : "confirmado"}`}
            {isRejected && "No disponible hoy"}
          </p>
        </div>
      </div>

      <div className="border-t border-white/5 px-3 py-2.5 text-xs leading-relaxed text-[#cfd8dc]">
        <p className="text-[11px] uppercase tracking-wide text-[#8696a0]">Detalle enviado:</p>
        <p className="mt-0.5">{card.description}</p>
        {card.catalogSubtotalArs > 0 && (
          <p className="mt-1 text-[11px] text-[#8696a0]">
            + Extras del catálogo: {formatArs(card.catalogSubtotalArs)}
          </p>
        )}
        {card.adminNote && (
          <p className="mt-1.5 rounded bg-white/5 px-2 py-1 text-[11px] text-[#ffd279]">
            Cocina: {card.adminNote}
          </p>
        )}
      </div>

      {isPending && (
        <div className="flex items-center gap-2 border-t border-white/5 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
          <span className="size-2 animate-ping rounded-full bg-amber-400" aria-hidden="true" />
          <span>Conectado en vivo. Te avisamos acá apenas Cristian responda.</span>
        </div>
      )}
    </div>
  )
}