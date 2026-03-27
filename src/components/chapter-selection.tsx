"use client"

import { useState } from "react"
import { Lock, BookOpen, ChevronRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Chapter } from "@/lib/quiz-data"
import { LockModal } from "@/components/lock-modal"

interface ChapterSelectionProps {
  chapters: Chapter[]
  onSelectChapter: (chapter: Chapter) => void
  completedQuestions: Record<number, number>
  isPremium: boolean
  onUnlock: () => Promise<void> | void
  checkoutLoading?: boolean
}

export function ChapterSelection({
  chapters,
  onSelectChapter,
  completedQuestions,
  isPremium,
  onUnlock,
  checkoutLoading = false,
}: ChapterSelectionProps) {
  const [lockModalOpen, setLockModalOpen] = useState(false)

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl text-balance">
          炭素会計アドバイザー3級
        </h1>
        <p className="text-muted-foreground">試験対策クイズ</p>
      </div>

      <div className="grid gap-4">
        {chapters.map((chapter) => {
          const completed = completedQuestions[chapter.id] || 0
          const total = chapter.questions.length
          const progressPercent = (completed / total) * 100
          const isLocked = chapter.id > 1 && !isPremium

          return (
            <Card
              key={chapter.id}
              className={`relative cursor-pointer transition-all duration-200 ${
                isLocked
                  ? "opacity-60 grayscale-[0.3] bg-muted/30 hover:opacity-70 hover:grayscale-[0.2] border-muted"
                  : "hover:shadow-md hover:border-primary/50"
              }`}
              onClick={() => {
                if (isLocked) {
                  setLockModalOpen(true)
                } else {
                  onSelectChapter(chapter)
                }
              }}
            >
              {isLocked && (
                <div className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-muted-foreground/20">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        isLocked
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary text-primary-foreground"
                      }`}
                    >
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-base font-semibold">
                        {chapter.title}
                      </CardTitle>
                      <CardDescription className="text-sm">
                        {chapter.description}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {chapter.id === 1 ? (
                      <Badge variant="outline" className="gap-1 border-primary/30 bg-primary/5 text-primary">
                        無料公開中
                      </Badge>
                    ) : null}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                      <span>学習進捗</span>
                      <span>{completed}/{total}問</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                  {!isLocked && (
                    <ChevronRight className="ml-4 h-5 w-5 shrink-0 text-muted-foreground" />
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary text-xs">i</span>
          第1章は無料でお試しいただけます。全章を学習するにはプレミアムプランへのアップグレードが必要です。
        </p>
      </div>

      <LockModal
        open={lockModalOpen}
        onOpenChange={setLockModalOpen}
        onUnlock={onUnlock}
        isLoading={checkoutLoading}
      />
    </div>
  )
}
