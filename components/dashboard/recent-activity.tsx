'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Activity,
  CheckCircle2,
  Clock
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { UserObjectiveProgress, Objective, SessionType } from '@/lib/types'

interface RecentActivityProps {
  recentProgress: (UserObjectiveProgress & { objective?: Objective })[]
}

const sessionLabels: Record<SessionType, string> = {
  session_1: 'Lecture resumes',
  session_2: 'Apprentissage 1',
  session_3: 'Apprentissage 2',
}

export function RecentActivity({ recentProgress }: RecentActivityProps) {
  // Create activity items from recent progress
  const activities = recentProgress.flatMap(progress => {
    const items = []
    const sessions: SessionType[] = ['session_1', 'session_2', 'session_3']

    for (const session of sessions) {
      const dateKey = `${session}_date` as keyof UserObjectiveProgress
      const completedKey = `${session}_completed` as keyof UserObjectiveProgress
      
      if (progress[completedKey] && progress[dateKey]) {
        items.push({
          id: `${progress.id}-${session}`,
          objectiveTitle: progress.objective?.title || 'Objectif',
          objectiveNumber: progress.objective?.objective_number,
          day: progress.objective?.day,
          session,
          date: progress[dateKey] as string,
          specialtyColor: progress.objective?.specialty?.color,
          specialtyName: progress.objective?.specialty?.name,
        })
      }
    }

    return items
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10)

  if (activities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Activite recente
          </CardTitle>
          <CardDescription>
            Tes dernieres sessions de revision
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm text-center py-8">
            Aucune activite recente. Commence a reviser pour voir ton historique ici.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Activite recente
        </CardTitle>
        <CardDescription>
          Tes dernieres sessions de revision
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success/10">
              <CheckCircle2 className="h-4 w-4 text-success" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium leading-none">
                Objectif {activity.objectiveNumber}: {activity.objectiveTitle}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-xs">
                  {activity.day}
                </Badge>
                <Badge 
                  variant="secondary" 
                  className="text-xs"
                >
                  {sessionLabels[activity.session]}
                </Badge>
                {activity.specialtyName && (
                  <Badge 
                    variant="outline"
                    className="text-xs"
                    style={{
                      borderColor: activity.specialtyColor,
                      color: activity.specialtyColor,
                    }}
                  >
                    {activity.specialtyName}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Clock className="mr-1 h-3 w-3" />
              {formatDistanceToNow(new Date(activity.date), { 
                addSuffix: true, 
                locale: fr 
              })}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
