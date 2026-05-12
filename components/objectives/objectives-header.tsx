'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, BookOpen } from 'lucide-react'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Specialty } from '@/lib/types'

interface ObjectivesHeaderProps {
  specialties: Specialty[]
  totalObjectives: number
  objectivesWithPdf: number
  totalPageCount: number
}

export function ObjectivesHeader({ specialties, totalObjectives, objectivesWithPdf, totalPageCount }: ObjectivesHeaderProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [formData, setFormData] = useState({
    day: 'J-1' as 'J-1' | 'J-2',
    specialty_id: '',
    objective_number: '',
    title: '',
    page_count: '',
    drive_link: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const supabase = createClient()

    try {
      const { error } = await supabase
        .from('objectives')
        .insert({
          day: formData.day,
          specialty_id: formData.specialty_id,
          objective_number: parseInt(formData.objective_number),
          title: formData.title,
          page_count: formData.page_count ? parseInt(formData.page_count) : 0,
          drive_link: formData.drive_link || null,
        })

      if (error) throw error

      setOpen(false)
      setFormData({
        day: 'J-1',
        specialty_id: '',
        objective_number: '',
        title: '',
        page_count: '',
        drive_link: '',
      })
      router.refresh()
    } catch (error) {
      console.error('Error creating objective:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BookOpen className="h-8 w-8" />
          Mes Objectifs
        </h1>
        <div className="flex items-center gap-4 mt-1">
          <p className="text-muted-foreground text-sm">
            {totalObjectives} objectif{totalObjectives > 1 ? 's' : ''} au total
          </p>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-32 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500" 
                style={{ width: `${(objectivesWithPdf / totalObjectives) * 100}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-primary">
              {objectivesWithPdf}/{totalObjectives} PDF
            </span>
          </div>
          <div className="flex items-center gap-2 bg-muted/50 px-2 py-0.5 rounded-full border">
            <span className="text-[11px] font-bold text-muted-foreground whitespace-nowrap">
              {totalPageCount.toLocaleString()} pages totales
            </span>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un objectif
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Nouvel objectif</DialogTitle>
            <DialogDescription>
              Ajoute un nouvel objectif a ta liste de revision.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="day">Jour</Label>
                  <Select
                    value={formData.day}
                    onValueChange={(value: 'J-1' | 'J-2') => 
                      setFormData(prev => ({ ...prev, day: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="J-1">J-1</SelectItem>
                      <SelectItem value="J-2">J-2</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="objective_number">Numero</Label>
                  <Input
                    id="objective_number"
                    type="number"
                    min="1"
                    placeholder="22"
                    value={formData.objective_number}
                    onChange={(e) => 
                      setFormData(prev => ({ ...prev, objective_number: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="specialty">Specialite</Label>
                <Select
                  value={formData.specialty_id}
                  onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, specialty_id: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir une specialite" />
                  </SelectTrigger>
                  <SelectContent>
                    {specialties.map((specialty) => (
                      <SelectItem key={specialty.id} value={specialty.id}>
                        <span className="flex items-center gap-2">
                          <span 
                            className="h-2 w-2 rounded-full" 
                            style={{ backgroundColor: specialty.color }}
                          />
                          {specialty.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="title">Titre</Label>
                <Input
                  id="title"
                  placeholder="Douleur thoracique aigue"
                  value={formData.title}
                  onChange={(e) => 
                    setFormData(prev => ({ ...prev, title: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="page_count">Nombre de pages (optionnel)</Label>
                <Input
                  id="page_count"
                  type="number"
                  min="0"
                  placeholder="45"
                  value={formData.page_count}
                  onChange={(e) => 
                    setFormData(prev => ({ ...prev, page_count: e.target.value }))
                  }
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="drive_link">Lien Drive (optionnel)</Label>
                <Input
                  id="drive_link"
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={formData.drive_link}
                  onChange={(e) => 
                    setFormData(prev => ({ ...prev, drive_link: e.target.value }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Ajout...' : 'Ajouter'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
