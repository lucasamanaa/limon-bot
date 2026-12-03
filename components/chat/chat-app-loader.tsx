"use client"

import dynamic from "next/dynamic"

// Client-only: timestamps, session id and crypto.randomUUID would mismatch during hydration.
export const ChatAppLoader = dynamic(() => import("./chat-app").then((m) => m.ChatApp), {
  ssr: false,
  loading: () => (
    <div className="flex h-dvh w-full flex-col bg-[#0b141a]">
      <div className="h-[59px] bg-[#202c33]" />
      <div className="flex-1" />
      <div className="h-[56px] bg-[#202c33]" />
    </div>
  ),
})
