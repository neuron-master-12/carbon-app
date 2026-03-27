"use client"

interface ProgressBarProps {
  current: number
  total: number
  correctCount: number
}

export function ProgressBar({ current, total, correctCount }: ProgressBarProps) {
  const progressPercentage = total > 0 ? (current / total) * 100 : 0
  const correctPercentage = current > 0 ? (correctCount / current) * 100 : 0

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          進捗: {current} / {total} 問
        </span>
        <span className="font-medium text-primary">
          正答率: {current > 0 ? Math.round(correctPercentage) : 0}%
        </span>
      </div>
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
      <div className="flex gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-primary" />
          <span>正解: {correctCount}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-destructive/60" />
          <span>不正解: {current - correctCount}</span>
        </div>
      </div>
    </div>
  )
}
