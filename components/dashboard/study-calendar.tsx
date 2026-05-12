'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  CheckCircle2,
  Coffee,
  ExternalLink
} from 'lucide-react'
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval 
} from 'date-fns'
import { fr } from 'date-fns/locale'
import { Badge } from '@/components/ui/badge'

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog'
import { BookOpen } from 'lucide-react'

interface StudyCalendarProps {
  tasks: any[]
}

export function StudyCalendar({ tasks }: StudyCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDateTasks, setSelectedDateTasks] = useState<any[]>([])
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 })
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  })

  // Group tasks by date for easy lookup
  const tasksByDate = tasks.reduce((acc: any, task) => {
    const date = task.scheduled_date
    if (!acc[date]) acc[date] = []
    acc[date].push(task)
    return acc
  }, {})

  const handleDayClick = (dayTasks: any[]) => {
    if (dayTasks.length > 0) {
      setSelectedDateTasks(dayTasks)
      setIsDetailsOpen(true)
    }
  }

  return (
    <div className="space-y-4">
      <Card className="border-primary/10 shadow-lg rounded-3xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between bg-primary/5 border-b border-primary/10 py-4">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl font-bold capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: fr })}
            </CardTitle>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={prevMonth} className="h-8 w-8 rounded-lg">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={nextMonth} className="h-8 w-8 rounded-lg">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-7 border-b bg-muted/30">
            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => (
              <div key={day} className="py-2 text-center text-xs font-bold text-muted-foreground uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px bg-muted/20">
            {calendarDays.map((day, idx) => {
              const dateStr = format(day, 'yyyy-MM-dd')
              const dayTasks = tasksByDate[dateStr] || []
              const isToday = isSameDay(day, new Date())
              const isCurrentMonth = isSameMonth(day, monthStart)
              const allCompleted = dayTasks.length > 0 && dayTasks.every((t: any) => t.is_completed)

              return (
                <div 
                  key={idx} 
                  onClick={() => handleDayClick(dayTasks)}
                  className={`min-h-[100px] p-2 bg-background transition-colors hover:bg-muted/5 cursor-pointer ${
                    !isCurrentMonth ? 'bg-muted/10 opacity-50' : ''
                  } ${isToday ? 'bg-primary/5' : ''}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-sm font-bold h-6 w-6 flex items-center justify-center rounded-full ${
                      isToday ? 'bg-primary text-white shadow-md' : 'text-muted-foreground'
                    }`}>
                      {format(day, 'd')}
                    </span>
                    {allCompleted && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                  
                  <div className="space-y-1 mt-1">
                    {dayTasks.map((task: any, tIdx: number) => {
                      if (task.session_type === 'rest') {
                        return (
                          <div key={tIdx} className="bg-orange-100 text-orange-600 border-orange-200 text-[10px] px-1.5 py-1 rounded-lg font-black flex items-center gap-1">
                            <Coffee className="h-3 w-3" /> REPOS
                          </div>
                        )
                      }
                      
                      if (tIdx >= 3) return null // Limit visible tasks but allow rest to show

                      return (
                        <div 
                          key={tIdx} 
                          className={`text-[9px] px-1.5 py-0.5 rounded-md truncate font-bold border transition-all ${
                            task.is_completed 
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 line-through' 
                            : ''
                          }`}
                          style={!task.is_completed ? { 
                            backgroundColor: `${task.objective?.specialty?.color || '#ccc'}15`, 
                            color: task.objective?.specialty?.color || '#666',
                            borderColor: `${task.objective?.specialty?.color || '#ccc'}40`
                          } : {}}
                          title={`${task.objective?.specialty?.name || 'Cours'}: ${task.objective?.title || ''}`}
                        >
                          {task.objective?.title}
                        </div>
                      )
                    })}
                    {dayTasks.filter(t => t.session_type !== 'rest').length > 3 && (
                      <div className="text-[9px] text-muted-foreground font-bold pl-1">
                        + {dayTasks.filter(t => t.session_type !== 'rest').length - 3} autres
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl border-primary/20 shadow-2xl overflow-hidden p-0">
          <div className="bg-primary/5 p-6 border-b border-primary/10">
            <DialogTitle className="text-2xl font-black flex items-center gap-2">
              <CalendarIcon className="h-6 w-6 text-primary" />
              {selectedDateTasks[0] && format(new Date(selectedDateTasks[0].scheduled_date), 'dd MMMM yyyy', { locale: fr })}
            </DialogTitle>
          </div>
          <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {selectedDateTasks.map((task: any, idx: number) => (
              <div key={idx} className={`p-4 rounded-2xl border transition-all ${
                task.session_type === 'rest' 
                ? 'bg-orange-50 border-orange-200' 
                : 'bg-muted/30 border-muted-foreground/10'
              }`}>
                {task.session_type === 'rest' ? (
                  <div className="flex items-center gap-4 text-orange-600">
                    <div className="bg-orange-100 p-3 rounded-xl">
                      <Coffee className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-lg font-black uppercase tracking-tight">Jour de Repos</p>
                      <p className="text-sm opacity-80 font-medium">Recharge tes batteries aujourd'hui.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge 
                        variant="outline" 
                        className="text-[10px] font-bold border-none"
                        style={{ backgroundColor: `${task.objective?.specialty?.color}20`, color: task.objective?.specialty?.color }}
                      >
                        {task.objective?.specialty?.name}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px] uppercase font-black px-2">
                        {task.session_type === 'session_1' ? 'Lecture' : task.session_type === 'session_2' ? 'Révision' : 'Sprint'}
                      </Badge>
                    </div>
                    <p className="font-bold text-lg leading-tight">{task.objective?.title}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium pt-1">
                      <div className="flex items-center gap-1">
                        <BookOpen className="h-3 w-3 text-primary" /> {task.pages_assigned} pages
                      </div>
                      <div className={`flex items-center gap-1 ${task.is_completed ? 'text-emerald-600' : ''}`}>
                        <CheckCircle2 className="h-3 w-3" /> {task.is_completed ? 'Terminé' : 'À faire'}
                      </div>
                    </div>
                    {(task.objective?.pdf_url || task.objective?.drive_link) && (
                      <Button 
                        className="w-full mt-3 rounded-xl h-10 gap-2 font-bold bg-primary/10 text-primary hover:bg-primary/20 border-none shadow-none"
                        onClick={() => window.open(task.objective.pdf_url || task.objective.drive_link, '_blank')}
                      >
                        Ouvrir le cours <ExternalLink className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
