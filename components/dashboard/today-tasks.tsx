'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  BookOpen, 
  FileText, 
  ExternalLink,
  CheckCircle2,
  Circle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Objective, UserObjectiveProgress, SessionType, SESSION_LABELS } from '@/lib/types'

interface TodayTasksProps {
  objectives: (Objective & { progress?: UserObjectiveProgress })[]
  userId: string
}

const sessionLabels: Record<SessionType, string> = {
  session_1: 'Lecture resumes',
  session_2: 'Apprentissage 1',
  session_3: 'Apprentissage 2',
}

const sessionColors: Record<SessionType, string> = {
  session_1: 'bg-session-1/20 text-session-1 border-session-1/30',
  session_2: 'bg-session-2/20 text-session-2 border-session-2/30',
  session_3: 'bg-session-3/20 text-session-3 border-session-3/30',
}

export function TodayTasks({ objectives, userId }: TodayTasksProps) {
  const router = useRouter()
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})

  const handleToggleSession = async (
    objectiveId: string, 
    sessionType: SessionType,
    currentValue: boolean,
    progressId?: string
  ) => {
    const key = `${objectiveId}-${sessionType}`
    setLoadingStates(prev => ({ ...prev, [key]: true }))

    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]

    try {
      if (progressId) {
        // Update existing progress
        await supabase
          .from('user_objective_progress')
          .update({
            [`${sessionType}_completed`]: !currentValue,
            [`${sessionType}_date`]: !currentValue ? today : null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', progressId)
      } else {
        // Create new progress record
        await supabase
          .from('user_objective_progress')
          .insert({
            user_id: userId,
            objective_id: objectiveId,
            [`${sessionType}_completed`]: true,
            [`${sessionType}_date`]: today,
          })
      }
      router.refresh()
    } catch (error) {
      console.error('Error updating progress:', error)
    } finally {
      setLoadingStates(prev => ({ ...prev, [key]: false }))
    }
  }

  if (objectives.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Objectifs du jour
          </CardTitle>
          <CardDescription>
            Aucun objectif planifie pour aujourd&apos;hui
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Va dans la section Calendrier pour planifier tes objectifs.
          </p>
          <Button variant="outline" className="mt-4" asChild>
            <a href="/dashboard/calendar">Planifier mes objectifs</a>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Objectifs du jour
        </CardTitle>
        <CardDescription>
          {objectives.length} objectif{objectives.length > 1 ? 's' : ''} a travailler
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {objectives.map((objective) => {
          const progress = objective.progress
          const sessions: SessionType[] = ['session_1', 'session_2', 'session_3']

          return (
            <div 
              key={objective.id} 
              className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">
                      {objective.day}
                    </Badge>
                    {objective.specialty && (
                      <Badge 
                        variant="secondary" 
                        className="text-xs"
                        style={{ 
                          backgroundColor: `${objective.specialty.color}20`,
                          color: objective.specialty.color,
                          borderColor: `${objective.specialty.color}40`
                        }}
                      >
                        {objective.specialty.name}
                      </Badge>
                    )}
                  </div>
                  <h4 className="font-medium">
                    Objectif {objective.objective_number}: {objective.title}
                  </h4>
                  {objective.page_count > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      <FileText className="inline h-3 w-3 mr-1" />
                      {objective.page_count} pages
                    </p>
                  )}
                </div>
                {(objective.pdf_url || objective.drive_link) && (
                  <Button variant="ghost" size="icon" asChild>
                    <a 
                      href={objective.pdf_url || objective.drive_link || '#'} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {sessions.map((session) => {
                  const isCompleted = progress?.[`${session}_completed` as keyof UserObjectiveProgress] as boolean
                  const isLoading = loadingStates[`${objective.id}-${session}`]

                  return (
                    <button
                      key={session}
                      onClick={() => handleToggleSession(
                        objective.id, 
                        session, 
                        isCompleted,
                        progress?.id
                      )}
                      disabled={isLoading}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm border transition-all ${
                        isCompleted 
                          ? 'bg-success/20 text-success border-success/30' 
                          : sessionColors[session]
                      } ${isLoading ? 'opacity-50' : 'hover:opacity-80'}`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                      {sessionLabels[session]}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
