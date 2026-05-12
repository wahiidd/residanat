import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ObjectivesList } from '@/components/objectives/objectives-list'
import { ObjectivesHeader } from '@/components/objectives/objectives-header'

export default async function ObjectivesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Fetch all specialties
  const { data: specialties } = await supabase
    .from('specialties')
    .select('*')
    .order('name')

  // Fetch all objectives with their specialties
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

  // Map progress to objectives
  const objectivesWithProgress = objectives?.map(obj => ({
    ...obj,
    progress: progress?.find(p => p.objective_id === obj.id) || null
  })) || []

  // Count objectives with PDF and total pages
  const objectivesWithPdf = objectives?.filter(obj => obj.pdf_url).length || 0
  const totalPageCount = objectives?.reduce((acc, obj) => acc + (obj.page_count || 0), 0) || 0

  return (
    <div className="space-y-6">
      <ObjectivesHeader 
        specialties={specialties || []} 
        totalObjectives={objectives?.length || 0}
        objectivesWithPdf={objectivesWithPdf}
        totalPageCount={totalPageCount}
      />
      <ObjectivesList 
        objectives={objectivesWithProgress}
        specialties={specialties || []}
        userId={user.id}
      />
    </div>
  )
}
