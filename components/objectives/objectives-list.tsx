'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Search, 
  Filter, 
  FileText, 
  ExternalLink,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Upload,
  Loader2,
  X
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { Objective, Specialty, UserObjectiveProgress, SessionType } from '@/lib/types'

interface ObjectivesListProps {
  objectives: (Objective & { progress: UserObjectiveProgress | null })[]
  specialties: Specialty[]
  userId: string
}

const sessionLabels: Record<SessionType, string> = {
  session_1: 'S1',
  session_2: 'S2',
  session_3: 'S3',
}

export function ObjectivesList({ objectives, specialties, userId }: ObjectivesListProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [dayFilter, setDayFilter] = useState<string>('all')
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})
  const [isUploadingPdf, setIsUploadingPdf] = useState<string | null>(null)

  const filteredObjectives = objectives.filter(obj => {
    // ... (rest of filtering logic remains same)
    if (search && !obj.title.toLowerCase().includes(search.toLowerCase())) return false
    if (dayFilter !== 'all' && obj.day !== dayFilter) return false
    if (specialtyFilter !== 'all' && obj.specialty_id !== specialtyFilter) return false
    if (statusFilter === 'completed') {
      return obj.progress?.session_1_completed && obj.progress?.session_2_completed && obj.progress?.session_3_completed
    }
    if (statusFilter === 'in_progress') {
      return (obj.progress?.session_1_completed || obj.progress?.session_2_completed || obj.progress?.session_3_completed) &&
             !(obj.progress?.session_1_completed && obj.progress?.session_2_completed && obj.progress?.session_3_completed)
    }
    if (statusFilter === 'not_started') {
      return !obj.progress?.session_1_completed && !obj.progress?.session_2_completed && !obj.progress?.session_3_completed
    }
    return true
  })

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handlePdfUpload = async (objectiveId: string, file: File) => {
    setIsUploadingPdf(objectiveId)
    const supabase = createClient()
    
    try {
      const fileName = `${Date.now()}-${file.name}`
      const { error: uploadError } = await supabase.storage
        .from('objectives-pdfs')
        .upload(fileName, file)
      
      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('objectives-pdfs')
        .getPublicUrl(fileName)

      const { error: updateError } = await supabase
        .from('objectives')
        .update({ pdf_url: publicUrl })
        .eq('id', objectiveId)

      if (updateError) throw updateError
      
      toast.success('PDF ajouté avec succès')
      router.refresh()
    } catch (error: any) {
      toast.error(`Erreur : ${error.message}`)
    } finally {
      setIsUploadingPdf(null)
    }
  }

  const handleRemovePdf = async (objectiveId: string) => {
    const supabase = createClient()
    try {
      const { error } = await supabase
        .from('objectives')
        .update({ pdf_url: null })
        .eq('id', objectiveId)
      
      if (error) throw error
      toast.success('PDF supprimé')
      router.refresh()
    } catch (error: any) {
      toast.error('Erreur lors de la suppression')
    }
  }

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
        await supabase
          .from('user_objective_progress')
          .update({
            [`${sessionType}_completed`]: !currentValue,
            [`${sessionType}_date`]: !currentValue ? today : null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', progressId)
      } else {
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

  const getCompletionStatus = (progress: UserObjectiveProgress | null) => {
    if (!progress) return { count: 0, label: 'Non commence', color: 'text-muted-foreground' }
    const count = [
      progress.session_1_completed,
      progress.session_2_completed,
      progress.session_3_completed
    ].filter(Boolean).length

    if (count === 3) return { count, label: 'Termine', color: 'text-success' }
    if (count > 0) return { count, label: 'En cours', color: 'text-warning' }
    return { count, label: 'Non commence', color: 'text-muted-foreground' }
  }

  return (
    <div className="space-y-4">
      {/* ... Filters and Results count (same as before) */}
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher un objectif..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select value={dayFilter} onValueChange={setDayFilter}>
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Jour" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="J-1">J-1</SelectItem>
              <SelectItem value="J-2">J-2</SelectItem>
            </SelectContent>
          </Select>

          <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Specialite" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              {specialties.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  <span className="flex items-center gap-2">
                    <span 
                      className="h-2 w-2 rounded-full" 
                      style={{ backgroundColor: s.color }}
                    />
                    {s.name}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="not_started">Non commences</SelectItem>
              <SelectItem value="in_progress">En cours</SelectItem>
              <SelectItem value="completed">Termines</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        {filteredObjectives.length} objectif{filteredObjectives.length > 1 ? 's' : ''} trouve{filteredObjectives.length > 1 ? 's' : ''}
      </p>

      <div className="space-y-8">
        {filteredObjectives.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Aucun objectif trouvé.</p>
            </CardContent>
          </Card>
        ) : (
          // Grouping by specialty
          Object.entries(
            filteredObjectives.reduce((acc, obj) => {
              const specName = obj.specialty?.name || 'Sans spécialité'
              if (!acc[specName]) acc[specName] = []
              acc[specName].push(obj)
              return acc
            }, {} as Record<string, typeof filteredObjectives>)
          ).map(([specName, items]) => (
            <div key={specName} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <div 
                  className="h-4 w-1 rounded-full" 
                  style={{ backgroundColor: items[0].specialty?.color || '#ccc' }}
                />
                <h3 className="font-bold text-lg tracking-tight">{specName}</h3>
                <Badge variant="secondary" className="ml-auto">{items.length} cours</Badge>
              </div>
              
              <div className="grid gap-2">
                {items.map((obj) => {
                  const status = getCompletionStatus(obj.progress)
                  const isExpanded = expandedIds.has(obj.id)
                  const sessions: SessionType[] = ['session_1', 'session_2', 'session_3']

                  return (
                    <Card key={obj.id} className="overflow-hidden border-muted/60 shadow-sm hover:shadow-md transition-shadow">
                      <div 
                        className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => toggleExpanded(obj.id)}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Badge variant="outline" className="shrink-0 font-mono text-[10px] h-5">{obj.day}</Badge>
                            <span className="font-medium truncate text-sm sm:text-base">
                              <span className="text-muted-foreground mr-2">{obj.objective_number}.</span>
                              {obj.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="hidden sm:flex items-center gap-1">
                              {sessions.map((session) => (
                                <div 
                                  key={session}
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                    obj.progress?.[`${session}_completed` as keyof UserObjectiveProgress] 
                                      ? 'bg-success/20 text-success' 
                                      : 'bg-muted text-muted-foreground'
                                  }`}
                                >
                                  {sessionLabels[session]}
                                </div>
                              ))}
                            </div>
                            <span className={`text-xs font-bold ${status.color}`}>{status.count}/3</span>
                            {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t bg-muted/20 p-4 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-4 text-sm">
                              {obj.pdf_url ? (
                                <div className="flex items-center gap-3 bg-primary/5 p-2.5 rounded-xl border border-primary/20 shadow-sm transition-all hover:shadow-md hover:bg-primary/10 group">
                                  <a 
                                    href={obj.pdf_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2.5 text-primary hover:underline font-bold text-sm"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="bg-primary text-white p-1.5 rounded-lg group-hover:scale-110 transition-transform">
                                      <FileText className="h-4 w-4" />
                                    </div>
                                    Ouvrir le cours officiel (FMT)
                                  </a>
                                  {obj.page_count > 0 && (
                                    <>
                                      <div className="h-5 w-[1px] bg-primary/20" />
                                      <span className="text-[10px] font-bold text-primary/70 bg-primary/10 px-1.5 py-0.5 rounded-md whitespace-nowrap">
                                        {obj.page_count} pages
                                      </span>
                                    </>
                                  )}
                                  <div className="h-5 w-[1px] bg-primary/20" />
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                                    title="Supprimer le lien"
                                    onClick={(e) => { e.stopPropagation(); handleRemovePdf(obj.id) }}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="file"
                                    id={`pdf-upload-${obj.id}`}
                                    className="hidden"
                                    accept=".pdf"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0]
                                      if (file) handlePdfUpload(obj.id, file)
                                    }}
                                  />
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="h-10 gap-2 border-dashed bg-background hover:bg-muted/50 rounded-xl px-4"
                                    disabled={isUploadingPdf === obj.id}
                                    asChild
                                  >
                                    <label htmlFor={`pdf-upload-${obj.id}`} className="cursor-pointer">
                                      {isUploadingPdf === obj.id ? (
                                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                                      ) : (
                                        <Upload className="h-5 w-5 text-primary" />
                                      )}
                                      <span className="font-bold text-sm">Ajouter un document</span>
                                    </label>
                                  </Button>
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap gap-2">
                              {sessions.map((session) => {
                                const isCompleted = obj.progress?.[`${session}_completed` as keyof UserObjectiveProgress] as boolean
                                const isLoading = loadingStates[`${obj.id}-${session}`]
                                const dateKey = `${session}_date` as keyof UserObjectiveProgress
                                const completedDate = obj.progress?.[dateKey] as string | null

                                return (
                                  <Button
                                    key={session}
                                    variant={isCompleted ? 'default' : 'outline'}
                                    size="sm"
                                    disabled={isLoading}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleToggleSession(obj.id, session, isCompleted, obj.progress?.id)
                                    }}
                                    className={`h-8 text-[11px] font-bold ${isCompleted ? 'bg-success hover:bg-success/90' : 'bg-background'}`}
                                  >
                                    {isCompleted ? <CheckCircle2 className="h-3 w-3 mr-1.5" /> : <Circle className="h-3 w-3 mr-1.5" />}
                                    {session === 'session_1' && 'Lecture'}
                                    {session === 'session_2' && 'Appr. 1'}
                                    {session === 'session_3' && 'Appr. 2'}
                                    {completedDate && (
                                      <span className="ml-1 opacity-70 font-normal">
                                        ({new Date(completedDate).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })})
                                      </span>
                                    )}
                                  </Button>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </Card>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
