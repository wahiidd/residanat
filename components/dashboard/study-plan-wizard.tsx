'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { CalendarIcon, Rocket, Loader2, Sparkles, Coffee, BookOpen } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { generateTasks } from '@/lib/study-planner'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { Objective } from '@/lib/types'

interface StudyPlanWizardProps {
  userId: string
  objectives: Objective[]
}

export function StudyPlanWizard({ userId, objectives }: StudyPlanWizardProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [startDate, setStartDate] = useState<Date>(new Date())
  const [pagesPerDay, setPagesPerDay] = useState(30)
  const [restFreq, setRestFreq] = useState(10)
  const router = useRouter()

  const generatePlan = async () => {
    if (pagesPerDay <= 0 || restFreq <= 0) {
      toast.error('Veuillez entrer des valeurs valides (> 0)')
      return
    }

    if (!objectives || objectives.length === 0) {
      toast.error('Aucun objectif trouvé pour générer le planning.')
      return
    }

    setLoading(true)
    const supabase = createClient()

    try {
      // 1. Create the plan record
      const { data: plan, error: planError } = await supabase
        .from('study_plans')
        .insert({
          user_id: userId,
          start_date: startDate.toISOString().split('T')[0],
          pages_per_day: pagesPerDay,
          rest_day_frequency: restFreq,
          status: 'active'
        })
        .select()
        .single()

      if (planError) throw planError

      // 2. Generate tasks using library
      const tasks = generateTasks({
        userId,
        planId: plan.id,
        startDate,
        pagesPerDay,
        restFreq,
        objectives
      })

      // 3. Batch insert tasks (chunked to avoid large payload errors)
      const chunkSize = 100
      for (let i = 0; i < tasks.length; i += chunkSize) {
        const chunk = tasks.slice(i, i + chunkSize)
        const { error: tasksError } = await supabase
          .from('scheduled_tasks')
          .insert(chunk)
        
        if (tasksError) throw tasksError
      }

      toast.success('Planning généré avec succès !')
      setOpen(false)
      
      // Force hard refresh to clear server cache
      window.location.reload()
      
    } catch (error: any) {
      console.error('Planning Generation Error:', error)
      toast.error(`Erreur: ${error.message || 'Erreur inconnue'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-700 shadow-lg gap-2 px-6 rounded-2xl group transition-all hover:scale-105 active:scale-95">
          <Rocket className="h-5 w-5 group-hover:animate-bounce" />
          Lancer ma planification
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] border-primary/20 shadow-2xl rounded-3xl overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-purple-500 to-pink-500" />
        
        <DialogHeader className="pt-4">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-warning" />
            Configurateur de Réussite
          </DialogTitle>
          <DialogDescription className="text-base">
            Définissez vos objectifs pour générer un planning sur-mesure.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-6">
          <div className="space-y-2">
            <Label className="text-sm font-bold flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-primary" />
              Date de début
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={`w-full justify-start text-left font-normal h-12 rounded-xl border-muted-foreground/20 hover:border-primary/50 transition-colors`}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, 'PPP', { locale: fr }) : <span>Choisir une date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 rounded-2xl shadow-xl border-primary/10" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => date && setStartDate(date)}
                  initialFocus
                  locale={fr}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="pages" className="text-sm font-bold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                Pages / jour
              </Label>
              <Input
                id="pages"
                type="number"
                value={isNaN(pagesPerDay) ? '' : pagesPerDay}
                onChange={(e) => setPagesPerDay(parseInt(e.target.value) || 0)}
                className="h-12 rounded-xl border-muted-foreground/20 focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rest" className="text-sm font-bold flex items-center gap-2">
                <Coffee className="h-4 w-4 text-primary" />
                Pause (cours)
              </Label>
              <Input
                id="rest"
                type="number"
                value={isNaN(restFreq) ? '' : restFreq}
                onChange={(e) => setRestFreq(parseInt(e.target.value) || 0)}
                className="h-12 rounded-xl border-muted-foreground/20 focus-visible:ring-primary"
                placeholder="Ex: 10"
              />
            </div>
          </div>

          <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
            <p className="text-xs text-muted-foreground leading-relaxed italic">
              "Le succès est la somme de petits efforts répétés jour après jour. Ta régularité est ta meilleure arme."
            </p>
          </div>
        </div>

        <DialogFooter className="sm:justify-between gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)} className="rounded-xl">
            Plus tard
          </Button>
          <Button 
            onClick={generatePlan} 
            disabled={loading}
            className="bg-primary hover:bg-primary/90 px-8 h-12 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Génération...
              </>
            ) : (
              'Générer mon planning'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
