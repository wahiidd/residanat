import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
export const dynamic = 'force-dynamic'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { RecentActivity } from '@/components/dashboard/recent-activity'
import { StudyPlanWizard } from '@/components/dashboard/study-plan-wizard'
import { PlanOverview } from '@/components/dashboard/plan-overview'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch all objectives for the wizard
  const { data: objectives } = await supabase
    .from('objectives')
    .select(`
      *,
      specialty:specialties(*)
    `)
    .order('day')
    .order('objective_number')

  // Fetch user's progress on all objectives
  const { data: progress } = await supabase
    .from('user_objective_progress')
    .select('*')
    .eq('user_id', user.id)

  // Fetch active study plan
  const { data: activePlan } = await supabase
    .from('study_plans')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  // Fetch tasks for the active plan
  let scheduledTasks: any[] = []
  if (activePlan) {
    const { data: tasks } = await supabase
      .from('scheduled_tasks')
      .select(`
        *,
        objective:objectives(
          *,
          specialty:specialties(*)
        )
      `)
      .eq('plan_id', activePlan.id)
      .order('order_index')
    
    scheduledTasks = tasks || []
  }

  // Get recent progress for activity feed
  const recentProgress = progress
    ?.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 5) || []

  const displayName = profile?.display_name || user.email?.split('@')[0] || 'Utilisateur'

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">
            Salut {displayName} ! 👋
          </h1>
          <p className="text-muted-foreground text-lg">
            {activePlan 
              ? "Ta route vers la réussite est tracée. Reste focus !" 
              : "Prêt à conquérir ton concours ? Commence par planifier ta réussite."}
          </p>
        </div>
        {!activePlan && (
          <StudyPlanWizard userId={user.id} objectives={objectives || []} />
        )}
      </div>

      <StatsCards 
        profile={profile}
        tasks={scheduledTasks}
        totalObjectives={75}
      />

      {activePlan ? (
        <PlanOverview 
          userId={user.id} 
          plan={activePlan} 
          tasks={scheduledTasks} 
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-muted/30 border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="bg-primary/10 p-4 rounded-full">
              <Rocket className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-xl font-bold">Aucune planification active</h3>
            <p className="text-muted-foreground max-w-xs">
              Clique sur le bouton "Lancer ma planification" pour générer ton calendrier de révision personnalisé.
            </p>
          </div>
          <RecentActivity recentProgress={recentProgress} />
        </div>
      )}
    </div>
  )
}

import { Rocket } from 'lucide-react'
