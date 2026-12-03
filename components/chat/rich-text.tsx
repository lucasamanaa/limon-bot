import { Fragment, type ReactNode } from "react"

const INLINE_PATTERN = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|`[^`\n]+`|https?:\/\/[^\s]+)/g

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE_PATTERN).map((part, i) => {
    if (!part) return null
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <strong key={i} className="font-semibold">{part.slice(1, -1)}</strong>
    }
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    if (part.startsWith("~") && part.endsWith("~") && part.length > 2) {
      return <s key={i}>{part.slice(1, -1)}</s>
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={i} className="rounded bg-black/25 px-1 font-mono text-[13px]">
          {part.slice(1, -1)}
        </code>
      )
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-[#53bdeb] underline-offset-2 hover:underline"
        >
          {part}
        </a>
      )
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

const BULLET_PATTERN = /^\s*(?:[-•*]|\d+[.)])\s+/

export function RichText({ text }: { text: string }) {
  const lines = text.split("\n")
  const blocks: ReactNode[] = []
  let bullets: string[] = []

  const flushBullets = () => {
    if (!bullets.length) return
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="my-0.5 flex flex-col gap-0.5 pl-1">
        {bullets.map((b, i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden="true" className="text-[#8696a0]">
              {"•"}
            </span>
            <span>{renderInline(b)}</span>
          </li>
        ))}
      </ul>,
    )
    bullets = []
  }

  lines.forEach((line, i) => {
    if (BULLET_PATTERN.test(line) && !/^\s*\*[^*\s]/.test(line)) {
      bullets.push(line.replace(BULLET_PATTERN, ""))
      return
    }
    flushBullets()
    blocks.push(
      <p key={`p-${i}`} className="min-h-[1.2em]">
        {renderInline(line)}
      </p>,
    )
  })
  flushBullets()

  return <div className="whitespace-pre-wrap break-words">{blocks}</div>
}
