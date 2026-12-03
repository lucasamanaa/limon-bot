import Image from "next/image"
import { cn } from "@/lib/utils"

type CciLogoProps = {
  variant?: "avatar" | "profile"
  className?: string
  label?: string
}

export function CciLogo({ variant = "avatar", className, label }: CciLogoProps) {
  const isProfile = variant === "profile"

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D91E18]",
        isProfile ? "size-40" : "size-10",
        className,
      )}
    >
      <Image
        src="/cci-avatar.png"
        alt={label ?? ""}
        aria-hidden={label ? undefined : true}
        fill
        sizes={isProfile ? "160px" : "40px"}
        priority={!isProfile}
        className="object-cover select-none"
        draggable={false}
      />
    </div>
  )
}
