"use client"

import { useState } from "react"
import { ArrowLeft, Check, X, ArrowRight, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProgressBar } from "@/components/progress-bar"
import { Chapter } from "@/lib/quiz-data"

interface QuizScreenProps {
  chapter: Chapter
  onBack: () => void
  onComplete: (correctCount: number) => void
}

export function QuizScreen({ chapter, onBack, onComplete }: QuizScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [answeredCount, setAnsweredCount] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  const currentQuestion = chapter.questions[currentIndex]
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer

  const handleSelectAnswer = (index: number) => {
    if (showResult) return
    setSelectedAnswer(index)
    setShowResult(true)
    setAnsweredCount((prev) => prev + 1)
    if (index === currentQuestion.correctAnswer) {
      setCorrectCount((prev) => prev + 1)
    }
  }

  const handleNext = () => {
    if (currentIndex < chapter.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    } else {
      setIsComplete(true)
      onComplete(correctCount)
    }
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setCorrectCount(0)
    setAnsweredCount(0)
    setIsComplete(false)
  }

  if (isComplete) {
    const percentage = Math.round((correctCount / chapter.questions.length) * 100)
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          章選択に戻る
        </Button>

        <Card className="text-center">
          <CardHeader>
            <CardTitle className="text-xl">お疲れ様でした！</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center gap-4">
              <div
                className={`flex h-24 w-24 items-center justify-center rounded-full text-4xl font-bold ${
                  percentage >= 80
                    ? "bg-primary/10 text-primary"
                    : percentage >= 60
                    ? "bg-accent/10 text-accent"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {percentage}%
              </div>
              <div className="space-y-1">
                <p className="text-lg font-medium">
                  {chapter.questions.length}問中{correctCount}問正解
                </p>
                <p className="text-sm text-muted-foreground">
                  {percentage >= 80
                    ? "素晴らしい成績です！"
                    : percentage >= 60
                    ? "良い調子です。もう少し頑張りましょう！"
                    : "復習が必要です。もう一度挑戦してみましょう。"}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button onClick={handleRestart} variant="outline" className="gap-2">
                <RotateCcw className="h-4 w-4" />
                もう一度最初から解く
              </Button>
              <Button onClick={onBack} className="gap-2">
                章選択に戻る
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          戻る
        </Button>
        <span className="text-sm font-medium text-muted-foreground">
          {chapter.title}
        </span>
      </div>

      <ProgressBar
        current={answeredCount}
        total={chapter.questions.length}
        correctCount={correctCount}
      />

      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              {currentIndex + 1}
            </span>
            <CardTitle className="text-base font-medium leading-relaxed sm:text-lg">
              {currentQuestion.question}
            </CardTitle>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            問題 {currentIndex + 1} / {chapter.questions.length}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index
            const isCorrectOption = index === currentQuestion.correctAnswer

            let buttonClass = "w-full justify-start items-start text-left h-auto min-h-0 py-3 px-4 font-normal whitespace-normal break-words"

            if (showResult) {
              if (isCorrectOption) {
                buttonClass += " bg-primary/10 border-primary text-primary hover:bg-primary/10"
              } else if (isSelected && !isCorrectOption) {
                buttonClass += " bg-destructive/10 border-destructive text-destructive hover:bg-destructive/10"
              } else {
                buttonClass += " opacity-50"
              }
            } else if (isSelected) {
              buttonClass += " border-primary bg-primary/5"
            }

            return (
              <Button
                key={index}
                variant="outline"
                className={buttonClass}
                onClick={() => handleSelectAnswer(index)}
                disabled={showResult}
              >
                <span className="mr-3 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="min-w-0 flex-1 break-words text-left">{option}</span>
                {showResult && isCorrectOption && (
                  <Check className="ml-2 h-5 w-5 shrink-0 text-primary" />
                )}
                {showResult && isSelected && !isCorrectOption && (
                  <X className="ml-2 h-5 w-5 shrink-0 text-destructive" />
                )}
              </Button>
            )
          })}
        </CardContent>
      </Card>

      {showResult && (
        <Card
          className={`animate-in fade-in slide-in-from-top duration-300 ${
            isCorrect ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5"
          }`}
        >
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  isCorrect
                    ? "bg-primary text-primary-foreground"
                    : "bg-destructive text-destructive-foreground"
                }`}
              >
                {isCorrect ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
              </div>
              <div className="space-y-1">
                <p className={`font-semibold ${isCorrect ? "text-primary" : "text-destructive"}`}>
                  {isCorrect ? "正解！" : "不正解"}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {showResult && (
        <Button onClick={handleNext} className="w-full gap-2">
          {currentIndex < chapter.questions.length - 1 ? (
            <>
              次の問題へ
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            "結果を見る"
          )}
        </Button>
      )}
    </div>
  )
}
