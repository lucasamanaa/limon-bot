"use client"

import { useState } from "react"
import Image from "next/image"
import { Salad } from "lucide-react"
import { cn } from "@/lib/utils"

type BrandLogoProps = {
  variant?: "avatar" | "profile"
  className?: string
  label?: string
}

export function BrandLogo({ variant = "avatar", className, label }: BrandLogoProps) {
  const [imgError, setImgError] = useState(false)
  const isProfile = variant === "profile"

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#a3e635] to-[#4d7c0f] text-[#0f1f05] shadow-inner",
        isProfile ? "size-40" : "size-10",
        className,
      )}
    >
      {!imgError ? (
        <Image
          src="/limon-avatar.png"
          alt={label ?? "Logo de Limón y Sal Viandas"}
          aria-hidden={label ? undefined : true}
          fill
          sizes={isProfile ? "160px" : "40px"}
          priority={!isProfile}
          className="object-cover select-none"
          draggable={false}
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center select-none">
          <Salad className={cn(isProfile ? "size-14" : "size-5")} strokeWidth={2.2} aria-hidden="true" />
          {isProfile && (
            <span className="mt-1 text-xs font-bold tracking-wider uppercase">
              Limón &amp; Sal
            </span>
          )}
        </div>
      )}
    </div>
  )
}