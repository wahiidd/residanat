'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { 
  Target, 
  Flame, 
  Coffee, 
  Clock,
  TrendingUp
} from 'lucide-react'
import type { Profile, UserObjectiveProgress } from '@/lib/types'

interface StatsCardsProps {
  profile: Profile | null
  tasks: any[]
  totalObjectives?: number
}

export function StatsCards({ profile, tasks, totalObjectives = 75 }: StatsCardsProps) {
  // We only track Session 1 (Lecture) progress for these stats as requested
  const session1Tasks = tasks.filter(t => t.session_type === 'session_1')
  
  // An objective is "completed" if all its tasks for session_1 are done
  const objectiveIds = Array.from(new Set(session1Tasks.map(t => t.objective_id).filter(Boolean)))
  
  const completedObjectives = objectiveIds.filter(id => {
    const objTasks = session1Tasks.filter(t => t.objective_id === id)
    return objTasks.length > 0 && objTasks.every(t => t.is_completed)
  }).length

  const inProgressObjectives = objectiveIds.filter(id => {
    const objTasks = session1Tasks.filter(t => t.objective_id === id)
    const doneCount = objTasks.filter(t => t.is_completed).length
    return doneCount > 0 && doneCount < objTasks.length
  }).length

  const completionPercentage = totalObjectives > 0 
    ? Math.round((completedObjectives / totalObjectives) * 100) 
    : 0

  const objectivesUntilRestDay = Math.max(0, 10 - (completedObjectives % 10))
  const restDaysEarned = Math.floor(completedObjectives / 10)

  // Calculate days remaining
  const today = new Date()
  const endDate = profile?.end_date ? new Date(profile.end_date) : new Date('2025-12-17')
  const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)))

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Progression globale</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{completedObjectives}/{totalObjectives}</div>
          <Progress value={completionPercentage} className="mt-2" />
          <p className="text-xs text-muted-foreground mt-2">
            {completionPercentage}% des objectifs termines
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">En cours</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{inProgressObjectives}</div>
          <p className="text-xs text-muted-foreground mt-2">
            Objectifs avec au moins 1 session
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Jours de repos</CardTitle>
          <Coffee className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{restDaysEarned}</div>
          <p className="text-xs text-muted-foreground mt-2">
            Encore {objectivesUntilRestDay} objectif{objectivesUntilRestDay > 1 ? 's' : ''} avant le prochain
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Jours restants</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{daysRemaining}</div>
          <p className="text-xs text-muted-foreground mt-2">
            {profile?.current_streak || 0} jours de suite
            <Flame className="inline h-3 w-3 ml-1 text-accent" />
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
