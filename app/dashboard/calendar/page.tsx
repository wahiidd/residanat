import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { StudyCalendar } from '@/components/dashboard/study-calendar'
import { Rocket } from 'lucide-react'
import { StudyPlanWizard } from '@/components/dashboard/study-plan-wizard'

export const dynamic = 'force-dynamic'

export default async function CalendarPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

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
  let objectives: any[] = []
  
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
  } else {
    // Fetch objectives for the wizard if no plan
    const { data: objectivesData } = await supabase
      .from('objectives')
      .select(`
        *,
        specialty:specialties(*)
      `)
      .order('day')
      .order('objective_number')
    objectives = objectivesData || []
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mon Calendrier</h1>
          <p className="text-muted-foreground">
            Visualise l'ensemble de ta préparation au concours.
          </p>
        </div>
        {!activePlan && (
          <StudyPlanWizard userId={user.id} objectives={objectives} />
        )}
      </div>

      {activePlan ? (
        <StudyCalendar tasks={scheduledTasks} />
      ) : (
        <div className="bg-muted/30 border-2 border-dashed rounded-3xl p-20 flex flex-col items-center justify-center text-center space-y-4">
          <div className="bg-primary/10 p-4 rounded-full">
            <Rocket className="h-12 w-12 text-primary" />
          </div>
          <h3 className="text-2xl font-bold">Planification requise</h3>
          <p className="text-muted-foreground max-w-sm">
            Génère ton planning pour voir tes sessions de révision s'afficher ici.
          </p>
        </div>
      )}
    </div>
  )
}
