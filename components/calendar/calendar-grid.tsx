"use client"

import { cn } from "@/lib/utils"
import type { DailyPlan } from "@/lib/types"
import { Skeleton } from "@/components/ui/skeleton"
import { Coffee, BookOpen } from "lucide-react"

interface CalendarGridProps {
  currentDate: Date
  dailyPlans: DailyPlan[]
  onDateSelect: (date: Date) => void
  selectedDate: Date | null
  loading: boolean
}

const DAYS_FR = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]

export function CalendarGrid({
  currentDate,
  dailyPlans,
  onDateSelect,
  selectedDate,
  loading,
}: CalendarGridProps) {
  // Generate calendar days
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
  
  // Adjust for Monday start (0 = Monday, 6 = Sunday)
  let startDay = firstDayOfMonth.getDay() - 1
  if (startDay < 0) startDay = 6
  
  const daysInMonth = lastDayOfMonth.getDate()
  const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7

  const days: (Date | null)[] = []
  
  // Previous month days
  for (let i = 0; i < startDay; i++) {
    const date = new Date(firstDayOfMonth)
    date.setDate(date.getDate() - (startDay - i))
    days.push(date)
  }
  
  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i))
  }
  
  // Next month days
  const remaining = totalCells - days.length
  for (let i = 1; i <= remaining; i++) {
    const date = new Date(lastDayOfMonth)
    date.setDate(date.getDate() + i)
    days.push(date)
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const getPlanForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0]
    return dailyPlans.find((p) => p.date === dateStr)
  }

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth()
  }

  const isToday = (date: Date) => {
    return date.toDateString() === today.toDateString()
  }

  const isSelected = (date: Date) => {
    return selectedDate?.toDateString() === date.toDateString()
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="grid grid-cols-7 border-b border-border">
          {DAYS_FR.map((day) => (
            <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="aspect-square p-2 border-b border-r border-border">
              <Skeleton className="h-6 w-6 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-7 border-b border-border bg-muted/30">
        {DAYS_FR.map((day) => (
          <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7">
        {days.map((date, index) => {
          if (!date) return <div key={index} />
          
          const plan = getPlanForDate(date)
          const objectivesCount = plan?.daily_objectives?.length || 0
          const completedCount = plan?.daily_objectives?.filter((o) => o.completed).length || 0

          return (
            <button
              key={index}
              onClick={() => onDateSelect(date)}
              className={cn(
                "aspect-square p-2 border-b border-r border-border transition-colors relative group",
                "hover:bg-muted/50",
                !isCurrentMonth(date) && "bg-muted/20 text-muted-foreground",
                isSelected(date) && "bg-primary/10 ring-2 ring-primary ring-inset",
                isToday(date) && "bg-accent/10"
              )}
            >
              <div className="flex flex-col h-full">
                <span
                  className={cn(
                    "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                    isToday(date) && "bg-primary text-primary-foreground"
                  )}
                >
                  {date.getDate()}
                </span>

                {plan && (
                  <div className="mt-auto space-y-1">
                    {plan.is_rest_day ? (
                      <div className="flex items-center justify-center gap-1 text-xs text-warning">
                        <Coffee className="h-3 w-3" />
                        <span className="hidden sm:inline">Repos</span>
                      </div>
                    ) : objectivesCount > 0 ? (
                      <div className="flex items-center justify-center gap-1 text-xs">
                        <BookOpen className="h-3 w-3 text-primary" />
                        <span className={cn(
                          completedCount === objectivesCount && objectivesCount > 0
                            ? "text-success"
                            : "text-muted-foreground"
                        )}>
                          {completedCount}/{objectivesCount}
                        </span>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
