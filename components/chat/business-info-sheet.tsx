import { Activity, Building2, Clock, MapPin, MessageCircle, Phone } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { COMPANY } from "@/lib/chat-api"
import type { TokenUsage } from "@/lib/chat-types"
import { CciLogo } from "./cci-logo"
import { VerifiedBadge } from "./verified-badge"

type BusinessInfoSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  usage: TokenUsage
  requestCount: number
}

const numberFormat = new Intl.NumberFormat("es-AR")

function InfoRow({ icon: Icon, label, children }: { icon: typeof Clock; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 px-6 py-4">
      <Icon className="mt-0.5 size-5 shrink-0 text-[#8696a0]" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-[#8696a0]">{label}</p>
        <div className="mt-0.5 text-[15px] leading-relaxed text-[#e9edef]">{children}</div>
      </div>
    </div>
  )
}

function TelemetryWidget({ usage, requestCount }: { usage: TokenUsage; requestCount: number }) {
  const stats = [
    { label: "Input", value: usage.inputTokens },
    { label: "Output", value: usage.outputTokens },
    { label: "Total", value: usage.totalTokens },
  ]
  return (
    <section aria-labelledby="telemetry-title" className="mx-4 mb-6 rounded-lg border border-[#00a884]/30 bg-[#0b141a] p-4">
      <div className="flex items-center justify-between">
        <h3 id="telemetry-title" className="flex items-center gap-2 text-sm font-medium text-[#e9edef]">
          <Activity className="size-4 text-[#00a884]" aria-hidden="true" />
          Telemetría de la sesión
        </h3>
        <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-[#00a884]">
          <span className="size-1.5 animate-pulse rounded-full bg-[#00a884]" aria-hidden="true" />
          En vivo
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-md bg-[#202c33] px-2 py-2.5 text-center">
            <dt className="text-[11px] uppercase tracking-wide text-[#8696a0]">{s.label}</dt>
            <dd className="mt-0.5 font-mono text-base tabular-nums text-[#e9edef]">{numberFormat.format(s.value)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-2 flex items-end justify-between rounded-md bg-[#202c33] px-3 py-2.5">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-[#8696a0]">Costo estimado</p>
          <p className="font-mono text-xl tabular-nums text-[#00a884]">
            {"US$ "}
            {usage.costUsd.toFixed(usage.costUsd < 0.01 ? 6 : 4)}
          </p>
        </div>
        <p className="text-xs text-[#8696a0]">
          {requestCount} {requestCount === 1 ? "consulta" : "consultas"}
        </p>
      </div>
    </section>
  )
}

export function BusinessInfoSheet({ open, onOpenChange, usage, requestCount }: BusinessInfoSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto border-l border-white/5 bg-[#111b21] p-0 text-[#e9edef] sm:max-w-md [&_[data-slot=sheet-close]]:text-[#aebac1] [&_[data-slot=sheet-close]]:hover:bg-white/10 [&_[data-slot=sheet-close]]:hover:text-[#e9edef]"
      >
        <SheetHeader className="flex h-[59px] shrink-0 justify-center bg-[#202c33] px-6 py-0">
          <SheetTitle className="text-base font-normal text-[#e9edef]">Información de la empresa</SheetTitle>
          <SheetDescription className="sr-only">Datos de contacto, horarios y telemetría de la demo</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col items-center bg-[#111b21] px-6 pt-7 pb-6 text-center">
          <CciLogo variant="profile" label="Logo de CCI Hormigón Elaborado" />
          <div className="mt-4 flex items-center gap-1.5">
            <h2 className="text-2xl text-[#e9edef]">{COMPANY.name}</h2>
            <VerifiedBadge className="size-5" />
          </div>
          <p className="mt-1 text-sm text-[#8696a0]">Cuenta de empresa oficial</p>
          <a
            href={`https://wa.me/${COMPANY.phoneDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#00a884] px-5 py-2 text-sm font-medium text-[#111b21] transition-colors hover:bg-[#06cf9c]"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Abrir en WhatsApp
          </a>
        </div>

        <div className="my-2 h-2 bg-[#0b141a]" aria-hidden="true" />

        <div className="divide-y divide-white/5 bg-[#111b21]">
          <InfoRow icon={Building2} label="Rubro">
            {COMPANY.category}
          </InfoRow>
          <InfoRow icon={Clock} label="Horarios de Oficina">
            {COMPANY.hours}
          </InfoRow>
          <InfoRow icon={Phone} label="Teléfono / WhatsApp">
            <a href={`https://wa.me/${COMPANY.phoneDigits}`} target="_blank" rel="noopener noreferrer" className="text-[#53bdeb] hover:underline">
              {COMPANY.phoneDisplay}
            </a>
          </InfoRow>
          <InfoRow icon={MapPin} label="Dirección">
            {COMPANY.address}
          </InfoRow>
        </div>

        <div className="my-2 h-2 bg-[#0b141a]" aria-hidden="true" />

        <p className="px-6 pt-3 pb-3 text-[13px] text-[#8696a0]">Demo</p>
        <TelemetryWidget usage={usage} requestCount={requestCount} />
      </SheetContent>
    </Sheet>
  )
}
