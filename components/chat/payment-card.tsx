import { CreditCard, ExternalLink, ShieldCheck } from "lucide-react"
import { formatArs } from "@/lib/chat-api"
import type { PaymentCardData } from "@/lib/chat-types"

export function PaymentCard({ payment }: { payment: PaymentCardData }) {
  return (
    <div className="w-[18.5rem] max-w-full overflow-hidden rounded-md border border-[#84cc16]/30 bg-black/20">
      <div className="flex items-center gap-3 p-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#84cc16]/20 text-[#a3e635]">
          <CreditCard className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-[#a3e635]">
            Link de pago · {payment.orderCode}
          </p>
          <p className="text-lg font-semibold text-[#e9edef]">
            {formatArs(payment.totalArs)}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2 border-t border-white/5 px-3 py-2 text-xs leading-relaxed text-[#8696a0]">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#00a884]" aria-hidden="true" />
        <span>
          Al completar el pago en la nueva pestaña, tu pedido pasa automáticamente a cocina.
        </span>
      </div>

      <a
        href={payment.checkoutPath}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2 border-t border-white/10 bg-[#00a884] px-4 py-2.5 text-sm font-semibold text-[#111b21] transition-colors hover:bg-[#06cf9c]"
      >
        <span>{payment.label}</span>
        <ExternalLink className="size-4" aria-hidden="true" />
      </a>
    </div>
  )
}