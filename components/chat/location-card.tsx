import { MapPin } from "lucide-react"
import type { LocationCardData } from "@/lib/chat-types"

export function LocationCard({ location }: { location: LocationCardData }) {
  const { lat, lng } = location
  const delta = 0.012
  const bbox = [lng - delta, lat - delta * 0.6, lng + delta, lat + delta * 0.6].join(",")
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`
  const openUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`

  return (
    <a
      href={openUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group block w-[17rem] max-w-full overflow-hidden rounded-md bg-black/15"
    >
      <div className="relative h-36 w-full overflow-hidden bg-[#2a3942]">
        <iframe
          title={`Mapa de ${location.name}`}
          src={mapUrl}
          loading="lazy"
          tabIndex={-1}
          className="pointer-events-none h-[calc(100%+40px)] w-full border-0 opacity-90 [filter:invert(0.9)_hue-rotate(180deg)_brightness(0.95)]"
        />
        <MapPin
          className="pointer-events-none absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-full fill-[#f15c6d] text-[#7a1f2a] drop-shadow"
          aria-hidden="true"
        />
      </div>
      <div className="flex items-start gap-2 p-3">
        <MapPin className="mt-0.5 size-4 shrink-0 text-[#00a884]" aria-hidden="true" />
        <div className="min-w-0">
          <p className="truncate font-medium text-[#e9edef] group-hover:underline">{location.name}</p>
          <p className="text-xs text-[#8696a0]">{location.address}</p>
        </div>
      </div>
    </a>
  )
}
