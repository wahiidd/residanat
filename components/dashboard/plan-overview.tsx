'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ChevronRight, 
  Play,
  Coffee,
  Brain,
  RefreshCw,
  RotateCcw,
  Trash2,
  Loader2,
  Plus,
  ExternalLink
} from 'lucide-react'
import { format, isSameDay, addDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { recalculateRemainingTasks } from '@/lib/study-planner'
import { useRouter } from 'next/navigation'
import { StudyCalendar } from '@/components/dashboard/study-calendar'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface PlanOverviewProps {
  userId: string
  plan: any
  tasks: any[]
}

export function PlanOverview({ userId, plan, tasks }: PlanOverviewProps) {
  const [todayTasks, setTodayTasks] = useState<any[]>([])
  const [showCheckIn, setShowCheckIn] = useState(false)
  const [checkInDone, setCheckInDone] = useState(false)
  const [showExtraSession, setShowExtraSession] = useState(false)
  const [showSecondExtraWarning, setShowSecondExtraWarning] = useState(false)
  const [isRecalculating, setIsRecalculating] = useState(false)
  const [isRestDay, setIsRestDay] = useState(false)
  const router = useRouter()
  
  const today = new Date().toISOString().split('T')[0]
  
  const handleRecalculate = async (fromDate: Date = new Date()) => {
    setIsRecalculating(true)
    const supabase = createClient()
    
    try {
      // 1. Get all current tasks to calculate new ones
      const { data: allTasks, error: fetchError } = await supabase
        .from('scheduled_tasks')
        .select('*, objective:objectives(*, specialty:specialties(*))')
        .eq('plan_id', plan.id)
        .order('order_index', { ascending: true })

      if (fetchError) throw fetchError

      // 2. Delete all uncompleted tasks from DB to replace them
      const { error: deleteError } = await supabase
        .from('scheduled_tasks')
        .delete()
        .eq('plan_id', plan.id)
        .eq('is_completed', false)

      if (deleteError) throw deleteError

      // 3. Recalculate
      const updatedTasks = recalculateRemainingTasks(
        allTasks, 
        fromDate, 
        plan.pages_per_day, 
        plan.rest_day_frequency,
        userId,
        plan.id
      )
      
      const remainingToInsert = updatedTasks.filter(t => !t.is_completed).map(t => ({
        plan_id: t.plan_id,
        user_id: t.user_id,
        objective_id: t.objective_id,
        session_type: t.session_type,
        scheduled_date: t.scheduled_date,
        order_index: t.order_index,
        pages_assigned: t.pages_assigned,
        is_completed: false
      }))

      // 4. Chunked Insert
      const chunkSize = 100
      for (let i = 0; i < remainingToInsert.length; i += chunkSize) {
        const chunk = remainingToInsert.slice(i, i + chunkSize)
        const { error: insertError } = await supabase
          .from('scheduled_tasks')
          .insert(chunk)
        if (insertError) throw insertError
      }
      
      toast.success('Planning réorganisé !')
      router.refresh()
    } catch (error: any) {
      console.error('Recalculate error:', error)
      toast.error(`Erreur: ${error.message}`)
    } finally {
      setIsRecalculating(false)
    }
  }

  const handleExtraRestDay = () => {
    // Shifting everything from tomorrow by 1 day
    handleRecalculate(addDays(new Date(), 1))
  }

  const handleResetPlan = async () => {
    if (typeof window !== 'undefined') {
      if (!window.confirm('Es-tu sûr de vouloir supprimer tout ton planning ? Cette action est irréversible.')) return
    }
    
    setIsRecalculating(true)
    const supabase = createClient()
    
    try {
      const { error } = await supabase
        .from('study_plans')
        .delete()
        .eq('id', plan.id)
        .eq('user_id', userId)

      if (error) throw error
      
      toast.success('Planning supprimé avec succès')
      router.refresh()
    } catch (error: any) {
      console.error('Reset error:', error)
      toast.error(`Erreur lors de la suppression: ${error.message || 'Erreur inconnue'}`)
    } finally {
      setIsRecalculating(false)
    }
  }

  const confirmExtraSession = async () => {
    const existingExtras = todayTasks.filter(t => t.session_type === 'extra').length
    
    if (existingExtras >= 2) {
      toast.error("Maximum 2 sessions supplémentaires par jour pour préserver ton sommeil. 😴")
      setShowExtraSession(false)
      return
    }

    if (existingExtras === 1 && !showSecondExtraWarning) {
      setShowSecondExtraWarning(true)
      return
    }

    const nextTask = tasks.find(t => t.scheduled_date > today && !t.is_completed)
    if (!nextTask) {
      toast.error("Plus d'objectifs à avancer !")
      return
    }

    setIsRecalculating(true)
    const supabase = createClient()
    
    try {
      const { error } = await supabase
        .from('scheduled_tasks')
        .update({ 
          scheduled_date: today,
          session_type: 'extra'
        })
        .eq('id', nextTask.id)

      if (error) throw error
      
      toast.success('Session de soir ajoutée !')
      setShowExtraSession(false)
      setShowSecondExtraWarning(false)
      router.refresh()
    } catch (error: any) {
      toast.error(`Erreur: ${error.message}`)
    } finally {
      setIsRecalculating(false)
    }
  }
  
  useEffect(() => {
    const todayItems = tasks.filter(t => t.scheduled_date === today)
    setTodayTasks(todayItems)
    setIsRestDay(todayItems.some(t => t.session_type === 'rest'))
    
    // Logic to show check-in modal if tasks are not completed and it's evening
    const now = new Date()
    if (now.getHours() >= 18 && todayItems.length > 0 && !isRestDay && !todayItems.every((t: any) => t.is_completed)) {
      setShowCheckIn(true)
    }
  }, [tasks, today, isRestDay])

  const toggleTask = async (taskId: string, currentStatus: boolean) => {
    const supabase = createClient()
    const { error } = await supabase
      .from('scheduled_tasks')
      .update({ is_completed: !currentStatus, completed_at: !currentStatus ? new Date().toISOString() : null })
      .eq('id', taskId)

    if (error) {
      toast.error('Erreur lors de la mise à jour')
    } else {
      toast.success(currentStatus ? 'Tâche annulée' : 'Bravo ! Objectif atteint')
      // Locally update for immediate feedback
      setTodayTasks(prev => prev.map(t => t.id === taskId ? { ...t, is_completed: !currentStatus } : t))

      // Update profile stats (total objectives)
      const { data: profile } = await supabase.from('profiles').select('total_objectives_completed').eq('id', userId).single()
      const newTotal = (profile?.total_objectives_completed || 0) + (currentStatus ? -1 : 1)
      await supabase.from('profiles').update({ total_objectives_completed: Math.max(0, newTotal) }).eq('id', userId)

      router.refresh()
    }
  }

  // Global progress calculation focused on Lecture 1 (75 objectives)
  const session1Tasks = tasks.filter(t => t.session_type === 'session_1')
  const objectiveIds = Array.from(new Set(session1Tasks.map(t => t.objective_id).filter(Boolean)))
  
  const completedCount = objectiveIds.filter(id => {
    const objTasks = session1Tasks.filter(t => t.objective_id === id)
    return objTasks.length > 0 && objTasks.every(t => t.is_completed)
  }).length
  
  const totalCount = 75
  const progressPercent = Math.min(100, Math.round((completedCount / totalCount) * 100))

  const baseTasks = todayTasks.filter(t => t.session_type !== 'extra')
  const extraTasks = todayTasks.filter(t => t.session_type === 'extra')
  
  const morningTasks: any[] = []
  const afternoonTasks: any[] = []
  let morningPagesCount = 0
  
  baseTasks.forEach(task => {
    if (morningPagesCount < 15) {
      morningTasks.push(task)
      morningPagesCount += task.pages_assigned || 0
    } else {
      afternoonTasks.push(task)
    }
  })

  return (
    <div className="space-y-6">
      {/* Progression Globale */}
      <Card className="border-primary/20 shadow-xl bg-gradient-to-br from-background to-primary/5 rounded-3xl overflow-hidden">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Brain className="h-6 w-6 text-primary" />
                Ton Parcours de Réussite
              </h2>
              <p className="text-muted-foreground text-sm">
                Session {todayTasks[0]?.session_type === 'session_1' ? '1 (Lecture)' : todayTasks[0]?.session_type === 'session_2' ? '2 (Approfondissement)' : '3 (Sprint Final)'}
              </p>
            </div>
            <Badge variant="secondary" className="px-3 py-1 rounded-full bg-primary/10 text-primary border-primary/20 font-bold">
              {progressPercent}% complété
            </Badge>
          </div>
          <Progress value={progressPercent} className="h-3 rounded-full bg-primary/10" />
          <div className="flex justify-between mt-2 text-xs font-bold text-muted-foreground">
            <span>{completedCount} cours validés</span>
            <span>{totalCount - completedCount} restants sur {totalCount}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Planning de la journée */}
        <Card className="lg:col-span-2 border-primary/10 shadow-lg rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Planning du jour
            </CardTitle>
            <span className="text-sm font-bold bg-muted px-3 py-1 rounded-full">
              {format(new Date(), 'EEEE d MMMM', { locale: fr })}
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            {isRestDay ? (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-6 bg-orange-50/50 rounded-3xl border border-orange-100">
                <div className="bg-orange-100 p-6 rounded-full shadow-inner animate-pulse">
                  <Coffee className="h-16 w-16 text-orange-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-orange-600">Repos Mérité ! ☕</h3>
                  <p className="text-muted-foreground max-w-sm px-6 leading-relaxed">
                    Ton cerveau a besoin de ce temps mort pour consolider les informations des 10 derniers objectifs. Profite-en pour te déconnecter totalement.
                  </p>
                </div>
                <div className="pt-4">
                  <Badge variant="outline" className="bg-white border-orange-200 text-orange-600 px-4 py-1.5 rounded-full font-bold">
                    RECHARGE EN COURS...
                  </Badge>
                </div>
              </div>
            ) : (
              <>
                {/* Morning Session */}
                <div className="relative pl-6 border-l-2 border-primary/20 space-y-3">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary shadow-[0_0_0_4px_rgba(var(--primary),0.1)]" />
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-primary uppercase tracking-wider">Session Matin (9h - 13h)</h3>
                    <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">4 HEURES</span>
                  </div>
                  
                  {morningTasks.length === 0 ? (
                    <div className="bg-muted/50 p-4 rounded-2xl border border-dashed text-center italic text-sm text-muted-foreground py-6">
                      Aucun cours de base prévu ce matin.
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {morningTasks.map((task) => (
                        <div 
                          key={task.id} 
                          className={`group flex items-center justify-between p-4 rounded-2xl border transition-all ${
                            task.is_completed 
                            ? 'bg-primary/5 border-primary/20 opacity-75' 
                            : 'bg-background hover:border-primary/40 hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <button 
                              onClick={() => toggleTask(task.id, task.is_completed)}
                              className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                                task.is_completed ? 'bg-primary border-primary text-white' : 'border-muted-foreground/30 group-hover:border-primary'
                              }`}
                            >
                              {task.is_completed && <CheckCircle2 className="h-4 w-4" />}
                            </button>
                            <div>
                              <p className={`font-bold text-sm ${task.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                                {task.objective.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge 
                                  variant="outline" 
                                  className="text-[10px] h-4 font-bold border-none"
                                  style={{ 
                                    backgroundColor: `${task.objective.specialty.color}20`,
                                    color: task.objective.specialty.color
                                  }}
                                >
                                  {task.objective.specialty.name}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground font-medium">
                                  {task.pages_assigned} pages
                                </span>
                              </div>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="opacity-0 group-hover:opacity-100 rounded-xl h-8 text-primary font-bold hover:bg-primary/10"
                            onClick={() => {
                              const link = task.objective.pdf_url || task.objective.drive_link
                              if (link) window.open(link, '_blank')
                              else toast.info("Lien PDF non disponible")
                            }}
                          >
                            PDF <ExternalLink className="ml-1 h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Afternoon Session */}
                <div className="relative pl-6 border-l-2 border-purple-200 space-y-3 mt-8">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-purple-500 shadow-[0_0_0_4px_rgba(168,85,247,0.1)]" />
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-purple-600 uppercase tracking-wider">Session Après-midi (14h - 18h)</h3>
                    <span className="text-[10px] bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-bold">4 HEURES</span>
                  </div>
                  
                  <div className="grid gap-3">
                    {afternoonTasks.map((task) => (
                      <div 
                        key={task.id} 
                        className={`group flex items-center justify-between p-4 rounded-2xl border transition-all ${
                          task.is_completed 
                          ? 'bg-purple-50 border-purple-200 opacity-75' 
                          : 'bg-background hover:border-purple-400 hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => toggleTask(task.id, task.is_completed)}
                            className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                              task.is_completed ? 'bg-purple-500 border-purple-500 text-white' : 'border-muted-foreground/30 group-hover:border-purple-500'
                            }`}
                          >
                            {task.is_completed && <CheckCircle2 className="h-4 w-4" />}
                          </button>
                          <div>
                            <p className={`font-bold text-sm ${task.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                              {task.objective.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge 
                                variant="outline" 
                                className="text-[10px] h-4 font-bold border-none"
                                style={{ 
                                  backgroundColor: `${task.objective.specialty.color}20`,
                                  color: task.objective.specialty.color
                                }}
                              >
                                {task.objective.specialty.name}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground font-medium">
                                {task.pages_assigned} pages
                              </span>
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="opacity-0 group-hover:opacity-100 rounded-xl h-8 text-purple-600 font-bold hover:bg-purple-100"
                          onClick={() => {
                            const link = task.objective.pdf_url || task.objective.drive_link
                            if (link) window.open(link, '_blank')
                            else toast.info("Lien PDF non disponible")
                          }}
                        >
                          PDF <ExternalLink className="ml-1 h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Extra Evening Session */}
                {todayTasks.some(t => t.session_type === 'extra') && (
                  <div className="relative pl-6 border-l-2 border-orange-200 space-y-3 mt-8">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-orange-500 shadow-[0_0_0_4px_rgba(249,115,22,0.1)]" />
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-orange-600 uppercase tracking-wider">Session du Soir (20h - 22h) 🌙</h3>
                      <Badge className="bg-orange-100 text-orange-600 border-none text-[10px] font-black">ANTICIPATION</Badge>
                    </div>
                    
                    <div className="grid gap-3">
                      {todayTasks.filter(t => t.session_type === 'extra').map((task) => (
                        <div 
                          key={task.id} 
                          className={`group flex items-center justify-between p-4 rounded-2xl border border-orange-200/50 transition-all ${
                            task.is_completed 
                            ? 'bg-orange-50 opacity-75' 
                            : 'bg-orange-50/50 hover:border-orange-400 hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <button 
                              onClick={() => toggleTask(task.id, task.is_completed)}
                              className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                                task.is_completed ? 'bg-orange-500 border-orange-500 text-white' : 'border-orange-300 group-hover:border-orange-500'
                              }`}
                            >
                              {task.is_completed && <CheckCircle2 className="h-4 w-4" />}
                            </button>
                            <div>
                              <p className={`font-bold text-sm ${task.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                                {task.objective.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge 
                                  variant="outline" 
                                  className="text-[10px] h-4 font-bold border-none"
                                  style={{ backgroundColor: `${task.objective.specialty.color}20`, color: task.objective.specialty.color }}
                                >
                                  {task.objective.specialty.name}
                                </Badge>
                                <span className="text-[10px] text-orange-600 font-bold">
                                  {task.pages_assigned} pages (+avance)
                                </span>
                              </div>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="opacity-0 group-hover:opacity-100 rounded-xl h-8 text-orange-600 font-bold hover:bg-orange-100"
                            onClick={() => {
                              const link = task.objective.pdf_url || task.objective.drive_link
                              if (link) window.open(link, '_blank')
                              else toast.info("Lien PDF non disponible")
                            }}
                          >
                            PDF <ExternalLink className="ml-1 h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

            <div className="pt-4">
              <Button 
                variant="outline" 
                className="w-full border-dashed rounded-2xl gap-2 h-12 text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/5 transition-all"
                onClick={() => setShowExtraSession(true)}
              >
                <Plus className="h-4 w-4" />
                Ajouter une session de soir (20h - 22h)
              </Button>
            </div>
            </>
            )}
          </CardContent>
        </Card>

        {/* Sidebar Status */}
        <div className="space-y-6">
          <Card className="border-none shadow-lg bg-primary text-primary-foreground rounded-3xl overflow-hidden relative">
            <div className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-white/10 rounded-full blur-3xl" />
            <CardHeader>
              <CardTitle className="text-lg">Prochain objectif</CardTitle>
            </CardHeader>
            <CardContent>
              {todayTasks.find(t => !t.is_completed) ? (
                <div className="space-y-4">
                  <p className="text-2xl font-black leading-tight">
                    {todayTasks.find(t => !t.is_completed).objective.title}
                  </p>
                  <Button 
                    className="w-full bg-white text-primary hover:bg-white/90 rounded-xl font-bold h-12 gap-2"
                    onClick={() => {
                      const nt = todayTasks.find(t => !t.is_completed)
                      if (nt) toggleTask(nt.id, false)
                    }}
                  >
                    C'est parti ! <Play className="h-4 w-4 fill-current" />
                  </Button>
                </div>
              ) : (
                <p className="font-bold text-center py-4 bg-white/10 rounded-2xl border border-white/20">
                  Journée terminée ! 🎉 <br/>
                  <span className="text-[10px] opacity-70 font-medium">Prends du temps pour toi.</span>
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-primary/10 shadow-lg rounded-3xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Coffee className="h-5 w-5 text-primary" />
                Gestion du temps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2 rounded-xl h-11"
                onClick={handleExtraRestDay}
                disabled={isRecalculating}
              >
                <Coffee className="h-4 w-4 text-warning" />
                Jour de repos imprévu
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2 rounded-xl h-11"
                onClick={() => handleRecalculate()}
                disabled={isRecalculating}
              >
                <RefreshCw className={`h-4 w-4 text-primary ${isRecalculating ? 'animate-spin' : ''}`} />
                Recalculer (Avance)
              </Button>
              <div className="pt-2 border-t border-primary/10 mt-2">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-2 rounded-xl h-11 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={handleResetPlan}
                  disabled={isRecalculating}
                >
                  <RotateCcw className="h-4 w-4" />
                  Recommencer du début
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/10 shadow-lg rounded-3xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-warning" />
                Conseil du jour
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed italic">
                "La mémoire se consolide pendant le sommeil. Ne sacrifie pas tes nuits pour un chapitre de plus. Une tête reposée retient 3 fois mieux."
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Daily Check-In Modal */}
      <Dialog open={showCheckIn} onOpenChange={setShowCheckIn}>
        <DialogContent className="sm:max-w-[480px] rounded-3xl border-primary/20 shadow-2xl overflow-hidden p-0">
          <div className="bg-primary/5 p-6 border-b border-primary/10 text-center">
            <DialogTitle className="text-2xl font-black">Bilan de la journée 🌙</DialogTitle>
            <DialogDescription className="text-base font-medium mt-1 text-primary/70">
              C'est l'heure de faire le point pour optimiser demain.
            </DialogDescription>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="bg-primary/5 p-5 rounded-2xl border border-primary/10 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold opacity-70 uppercase tracking-wider">Progression</p>
                <p className="text-3xl font-black text-primary">
                  {todayTasks.filter(t => t.is_completed).length} / {todayTasks.length}
                </p>
              </div>
              <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-pulse" />
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Cours à reporter :</h4>
              <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2">
                {todayTasks.filter(t => !t.is_completed).map((task) => (
                  <div key={task.id} className="p-4 rounded-xl border bg-muted/30 space-y-3">
                    <div className="flex justify-between items-start">
                      <p className="font-bold text-sm leading-tight max-w-[70%]">{task.objective.title}</p>
                      <Badge variant="outline" className="text-[10px] font-bold">{task.pages_assigned} pages prévues</Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <Label htmlFor={`pages-${task.id}`} className="text-xs font-bold whitespace-nowrap">Pages lues :</Label>
                      <Input 
                        id={`pages-${task.id}`}
                        type="number"
                        min="0"
                        max={task.pages_assigned}
                        className="h-8 rounded-lg text-sm font-bold bg-background"
                        placeholder="0"
                        defaultValue="0"
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0
                          // Update this specific task in todayTasks locally for recalculation
                          setTodayTasks(prev => prev.map(t => t.id === task.id ? { ...t, pages_done: val } : t))
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-sm text-muted-foreground italic text-center">
              "Le succès, c'est de passer d'échec en échec sans perdre son enthousiasme." — Winston Churchill
            </p>
          </div>

          <DialogFooter className="p-6 pt-0 flex-col sm:flex-row gap-3">
            <Button variant="outline" onClick={() => setShowCheckIn(false)} className="w-full rounded-xl h-12 font-bold">
              J'ai encore fini !
            </Button>
            <Button 
              onClick={async () => { 
                // Update pages_assigned for incomplete tasks to reflect what WAS DONE
                const supabase = createClient()
                const uncompleted = todayTasks.filter(t => !t.is_completed)
                
                for (const t of uncompleted) {
                  const pagesDone = t.pages_done || 0
                  const pagesRemaining = t.pages_assigned - pagesDone
                  
                  if (pagesDone > 0) {
                    // Update current task to the pages actually done
                    await supabase.from('scheduled_tasks').update({ pages_assigned: pagesDone, is_completed: true }).eq('id', t.id)
                    // If pages remain, they will be handled by the recalculate logic which takes uncompleted tasks
                    // But we need to make sure the recalculate logic sees the remaining pages.
                    // To keep it simple: we update the task to pagesRemaining and keep is_completed: false
                    await supabase.from('scheduled_tasks').update({ pages_assigned: pagesRemaining, is_completed: false }).eq('id', t.id)
                  }
                }
                
                await handleRecalculate()
                setShowCheckIn(false)
              } } 
              className="w-full rounded-xl h-12 font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20"
            >
              C'est mon bilan final
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Extra Session Modal */}
      <Dialog open={showExtraSession} onOpenChange={(open) => { setShowExtraSession(open); if(!open) setShowSecondExtraWarning(false) }}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl border-primary/20 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-black">
              {showSecondExtraWarning ? (
                <AlertCircle className="h-6 w-6 text-destructive" />
              ) : (
                <Coffee className="h-6 w-6 text-orange-500" />
              )}
              {showSecondExtraWarning ? "Attention : Surmenage ?" : "Session supplémentaire ?"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {showSecondExtraWarning ? (
              <div className="bg-destructive/10 p-5 rounded-2xl border border-destructive/20 space-y-3">
                <p className="text-sm font-bold text-destructive leading-relaxed">
                  C'est ta **DEUXIÈME** session supplémentaire aujourd'hui. ⚠️
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Ton cerveau a une limite de stockage. Forcer maintenant pourrait nuire à ta mémorisation à long terme. Es-tu vraiment certain de vouloir continuer ?
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm leading-relaxed font-medium">
                  Tu veux avancer un cours de demain à **ce soir (20h - 22h)** ? 
                </p>
                <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
                  <p className="text-xs text-orange-700 font-bold leading-relaxed">
                    ⚠️ RAPPEL : Le repos fait partie de la révision. Ne force pas si tu sens la moindre fatigue.
                  </p>
                </div>
              </>
            )}
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="ghost" onClick={() => { setShowExtraSession(false); setShowSecondExtraWarning(false); }} className="rounded-xl h-11">
              Annuler
            </Button>
            <Button 
              onClick={confirmExtraSession} 
              disabled={isRecalculating}
              variant={showSecondExtraWarning ? "destructive" : "default"}
              className={`rounded-xl font-bold h-11 ${!showSecondExtraWarning ? 'bg-orange-500 hover:bg-orange-600 text-white' : ''}`}
            >
              {isRecalculating ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
              {showSecondExtraWarning ? "J'insiste, je suis en forme" : "Confirmer (20h-22h)"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}


