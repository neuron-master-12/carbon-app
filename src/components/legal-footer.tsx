import Link from "next/link"
import { cn } from "@/lib/utils"

export function LegalFooter({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground",
        className
      )}
    >
      <Link href="/terms" className="underline-offset-4 hover:text-foreground hover:underline">
        利用規約
      </Link>
      <span aria-hidden className="text-border">
        |
      </span>
      <Link href="/privacy" className="underline-offset-4 hover:text-foreground hover:underline">
        プライバシーポリシー
      </Link>
    </div>
  )
}
