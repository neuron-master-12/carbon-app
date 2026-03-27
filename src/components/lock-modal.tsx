"use client"

import { Lock, Sparkles } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface LockModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUnlock: () => Promise<void> | void
  isLoading?: boolean
}

export function LockModal({ open, onOpenChange, onUnlock, isLoading = false }: LockModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl">
            有料版限定コンテンツ
          </DialogTitle>
          <DialogDescription className="text-center text-base leading-relaxed">
            ここから先は有料版限定です。全300問と詳細解説をアンロックして、最短合格を目指しませんか？
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col gap-4 sm:flex-col">
          <Button
            size="lg"
            className="relative w-full gap-2 overflow-hidden bg-gradient-to-r from-primary via-primary to-primary/90 py-6 text-base font-semibold shadow-lg ring-2 ring-primary/30 transition-all hover:scale-[1.02] hover:shadow-xl hover:ring-primary/50 active:scale-[0.98]"
            onClick={() => {
              void onUnlock()
            }}
            disabled={isLoading}
          >
            <Sparkles className="h-5 w-5" />
            {isLoading ? "決済ページへ移動中..." : "今すぐアンロックする（購入）"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => onOpenChange(false)}
          >
            閉じる
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
