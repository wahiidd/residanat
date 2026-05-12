"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { X, Plus, Coffee, BookOpen, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { DailyPlan, Objective, DailyObjective } from "@/lib/types"

interface DayDetailProps {
  date: Date
  dailyPlan?: DailyPlan
  objectives: Objective[]
  onClose: () => void
  onRefresh: () => void
}

const SESSION_LABELS = {
  session_1: "Lecture des resumes",
  session_2: "Apprentissage 1",
  session_3: "Apprentissage 2",
}

const DAYS_FR = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"]
const MONTHS_FR = [
  "janvier", "fevrier", "mars", "avril", "mai", "juin",
  "juillet", "aout", "septembre", "octobre", "novembre", "decembre"
]

export function DayDetail({ date, dailyPlan, objectives, onClose, onRefresh }: DayDetailProps) {
  const [selectedObjective, setSelectedObjective] = useState<string>("")
  const [selectedSession, setSelectedSession] = useState<string>("session_1")
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const dateStr = date.toISOString().split("T")[0]
  const dayName = DAYS_FR[date.getDay()]
  const monthName = MONTHS_FR[date.getMonth()]

  const handleToggleRestDay = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (dailyPlan) {
      await supabase
        .from("daily_plans")
        .update({ is_rest_day: !dailyPlan.is_rest_day })
        .eq("id", dailyPlan.id)
    } else {
      await supabase.from("daily_plans").insert({
        user_id: user.id,
        date: dateStr,
        is_rest_day: true,
      })
    }

    onRefresh()
    setLoading(false)
  }

  const handleAddObjective = async () => {
    if (!selectedObjective) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    let planId = dailyPlan?.id

    // Create daily plan if it doesn't exist
    if (!planId) {
      const { data: newPlan } = await supabase
        .from("daily_plans")
        .insert({
          user_id: user.id,
          date: dateStr,
          is_rest_day: false,
        })
        .select()
        .single()
      
      planId = newPlan?.id
    }

    if (planId) {
      await supabase.from("daily_objectives").insert({
        daily_plan_id: planId,
        objective_id: selectedObjective,
        session_type: selectedSession,
        order_index: (dailyPlan?.daily_objectives?.length || 0),
      })
    }

    setSelectedObjective("")
    onRefresh()
    setLoading(false)
  }

  const handleToggleComplete = async (dailyObjective: DailyObjective) => {
    setLoading(true)
    await supabase
      .from("daily_objectives")
      .update({ completed: !dailyObjective.completed })
      .eq("id", dailyObjective.id)

    onRefresh()
    setLoading(false)
  }

  const handleRemoveObjective = async (dailyObjectiveId: string) => {
    setLoading(true)
    await supabase
      .from("daily_objectives")
      .delete()
      .eq("id", dailyObjectiveId)

    onRefresh()
    setLoading(false)
  }

  const dailyObjectives = dailyPlan?.daily_objectives || []

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="text-lg">
            {dayName} {date.getDate()} {monthName}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {dailyObjectives.length} objectif{dailyObjectives.length > 1 ? "s" : ""} planifie{dailyObjectives.length > 1 ? "s" : ""}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Rest day toggle */}
        <Button
          variant={dailyPlan?.is_rest_day ? "default" : "outline"}
          size="sm"
          className="w-full"
          onClick={handleToggleRestDay}
          disabled={loading}
        >
          <Coffee className="mr-2 h-4 w-4" />
          {dailyPlan?.is_rest_day ? "Jour de repos" : "Marquer comme jour de repos"}
        </Button>

        {!dailyPlan?.is_rest_day && (
          <>
            {/* Add objective form */}
            <div className="space-y-3 pt-4 border-t border-border">
              <p className="text-sm font-medium">Ajouter un objectif</p>
              
              <Select value={selectedObjective} onValueChange={setSelectedObjective}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un objectif" />
                </SelectTrigger>
                <SelectContent>
                  {objectives.map((obj) => (
                    <SelectItem key={obj.id} value={obj.id}>
                      <span className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: obj.specialty?.color }}
                        />
                        {obj.day} - Obj. {obj.objective_number}: {obj.title}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedSession} onValueChange={setSelectedSession}>
                <SelectTrigger>
                  <SelectValue placeholder="Type de session" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="session_1">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-session-1" />
                      Lecture des resumes
                    </span>
                  </SelectItem>
                  <SelectItem value="session_2">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-session-2" />
                      Apprentissage 1
                    </span>
                  </SelectItem>
                  <SelectItem value="session_3">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-session-3" />
                      Apprentissage 2
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>

              <Button
                size="sm"
                className="w-full"
                onClick={handleAddObjective}
                disabled={!selectedObjective || loading}
              >
                <Plus className="mr-2 h-4 w-4" />
                Ajouter
              </Button>
            </div>

            {/* Objectives list */}
            {dailyObjectives.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-border">
                <p className="text-sm font-medium">Objectifs du jour</p>
                
                {dailyObjectives.map((dailyObj) => (
                  <div
                    key={dailyObj.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-lg border border-border",
                      dailyObj.completed && "bg-success/10 border-success/30"
                    )}
                  >
                    <Checkbox
                      checked={dailyObj.completed}
                      onCheckedChange={() => handleToggleComplete(dailyObj)}
                      disabled={loading}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{
                            borderColor: dailyObj.objective?.specialty?.color,
                            color: dailyObj.objective?.specialty?.color,
                          }}
                        >
                          {dailyObj.objective?.specialty?.name}
                        </Badge>
                        <span
                          className={cn(
                            "text-xs px-2 py-0.5 rounded-full",
                            dailyObj.session_type === "session_1" && "bg-session-1/20 text-session-1",
                            dailyObj.session_type === "session_2" && "bg-session-2/20 text-session-2",
                            dailyObj.session_type === "session_3" && "bg-session-3/20 text-session-3"
                          )}
                        >
                          {SESSION_LABELS[dailyObj.session_type as keyof typeof SESSION_LABELS]}
                        </span>
                      </div>
                      <p className={cn(
                        "text-sm mt-1",
                        dailyObj.completed && "line-through text-muted-foreground"
                      )}>
                        <span className="font-medium">{dailyObj.objective?.day}</span> - Obj. {dailyObj.objective?.objective_number}: {dailyObj.objective?.title}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleRemoveObjective(dailyObj.id)}
                      disabled={loading}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
