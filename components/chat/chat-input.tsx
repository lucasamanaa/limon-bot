"use client"

import { useRef, useState } from "react"
import { Mic, RotateCcw, SendHorizontal, Smile } from "lucide-react"
import { cn } from "@/lib/utils"

const QUICK_EMOJIS = ["👍", "🙏", "😊", "👋", "🚚", "🏗️", "✅", "📍"]

type ChatInputProps = {
  disabled: boolean
  onSend: (text: string) => void
  onReset: () => void
}

export function ChatInput({ disabled, onSend, onReset }: ChatInputProps) {
  const [value, setValue] = useState("")
  const [emojiOpen, setEmojiOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const hasText = value.trim().length > 0

  const submit = () => {
    const text = value.trim()
    if (!text || disabled) return
    onSend(text)
    setValue("")
    setEmojiOpen(false)
  }

  return (
    <footer className="relative z-10 shrink-0 bg-[#202c33]">
      {emojiOpen && (
        <div className="flex flex-wrap gap-1 border-b border-white/5 px-4 py-2" role="group" aria-label="Emojis rápidos">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                setValue((v) => v + emoji)
                inputRef.current?.focus()
              }}
              className="flex size-10 items-center justify-center rounded-md text-xl transition-colors hover:bg-white/10"
              aria-label={`Insertar ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex items-center gap-1 px-2 py-[7px] sm:gap-2 sm:px-4"
      >
        <button
          type="button"
          onClick={() => setEmojiOpen((o) => !o)}
          aria-expanded={emojiOpen}
          aria-label="Emojis"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10",
            emojiOpen ? "text-[#00a884]" : "text-[#8696a0]",
          )}
        >
          <Smile className="size-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            setValue("")
            setEmojiOpen(false)
            onReset()
          }}
          aria-label="Reiniciar demo"
          title="Reiniciar demo"
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[#8696a0] transition-colors hover:bg-white/10 hover:text-[#e9edef]"
        >
          <RotateCcw className="size-5" aria-hidden="true" />
          <span className="hidden text-xs font-medium md:inline">Reset Demo</span>
        </button>
        <label htmlFor="chat-message" className="sr-only">
          Escribe un mensaje
        </label>
        <input
          ref={inputRef}
          id="chat-message"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
          }}
          placeholder="Escribe un mensaje"
          autoComplete="off"
          className="h-[42px] min-w-0 flex-1 rounded-lg bg-[#2a3942] px-4 text-[15px] text-[#e9edef] placeholder:text-[#8696a0] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#00a884]/60"
        />
        <button
          type={hasText ? "submit" : "button"}
          onClick={hasText ? undefined : () => inputRef.current?.focus()}
          disabled={hasText && disabled}
          aria-label={hasText ? "Enviar mensaje" : "Mensaje de voz (escribe para enviar)"}
          className="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-[#00a884] text-[#111b21] transition-colors hover:bg-[#06cf9c] disabled:opacity-60"
        >
          {hasText ? <SendHorizontal className="size-5" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}
        </button>
      </form>
    </footer>
  )
}
