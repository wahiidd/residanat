import { addDays } from 'date-fns'

export interface PlanningParams {
  userId: string
  planId: string
  startDate: Date
  pagesPerDay: number
  restFreq: number
  objectives: any[]
}

export function generateTasks(params: PlanningParams) {
  const { userId, planId, startDate, pagesPerDay, restFreq, objectives } = params
  const tasks: any[] = []
  let currentDate = new Date(startDate)
  let objectivesProcessed = 0

  const advanceDate = () => {
    currentDate = addDays(currentDate, 1)
  }

  const scheduleSession = (sessionType: string, pPerDay: number) => {
    let currentDayPagesLeft = pPerDay
    
    for (const obj of objectives) {
      let pagesRemainingInCourse = obj.page_count || 1
      
      while (pagesRemainingInCourse > 0) {
        // We force-split into max 15 pages per task for the morning/afternoon logic
        const sessionQuota = 15
        const canDoInTask = Math.min(pagesRemainingInCourse, sessionQuota, currentDayPagesLeft)
        
        if (canDoInTask > 0) {
          tasks.push({
            plan_id: planId,
            user_id: userId,
            objective_id: obj.id,
            session_type: sessionType,
            scheduled_date: currentDate.toISOString().split('T')[0],
            order_index: tasks.length,
            pages_assigned: canDoInTask
          })
          
          pagesRemainingInCourse -= canDoInTask
          currentDayPagesLeft -= canDoInTask
        }

        if (currentDayPagesLeft <= 0 && pagesRemainingInCourse > 0) {
          advanceDate()
          currentDayPagesLeft = pPerDay
        }
      }

      objectivesProcessed++
      
      // If objective finished exactly at day end, we still advance for next objective or rest
      if (currentDayPagesLeft <= 0) {
        advanceDate()
        currentDayPagesLeft = pPerDay
      }

      if (objectivesProcessed % restFreq === 0) {
        advanceDate() // Rest day
        tasks.push({
          plan_id: planId,
          user_id: userId,
          objective_id: null,
          session_type: 'rest',
          scheduled_date: currentDate.toISOString().split('T')[0],
          order_index: tasks.length,
          pages_assigned: 0
        })
        advanceDate() // Back to work
        currentDayPagesLeft = pPerDay
      }
    }
    advanceDate()
  }

  scheduleSession('session_1', pagesPerDay)
  scheduleSession('session_2', pagesPerDay * 2)
  scheduleSession('session_3', pagesPerDay * 4)

  return tasks
}

/**
 * Recalculates the remaining schedule starting from fromDate.
 * It takes all uncompleted tasks, extracts the remaining pages, 
 * and re-distributes them across the timeline.
 */
export function recalculateRemainingTasks(
  allTasks: any[], 
  fromDate: Date, 
  pagesPerDay: number, 
  restFreq: number,
  userId: string,
  planId: string
) {
  const completedTasks = allTasks.filter(t => t.is_completed)
  const remainingTasks = allTasks.filter(t => !t.is_completed && t.session_type !== 'rest')
  
  // Extract uncompleted objectives in order
  // We need to keep the session context
  const sessions = ['session_1', 'session_2', 'session_3', 'extra']
  let currentDate = new Date(fromDate)
  const newTasks: any[] = []
  
  // We group remaining tasks by their original objective and session to re-calculate
  // But simpler: just iterate through remaining tasks and re-pack them into 30-page days
  let currentDayPagesLeft = pagesPerDay
  let objectivesFinishedCount = completedTasks.filter(t => t.objective_id && t.is_completed).length // Approximate

  // Helper to get quota for a task type
  const getQuota = (type: string) => {
    if (type === 'session_1') return pagesPerDay
    if (type === 'session_2') return pagesPerDay * 2
    if (type === 'session_3') return pagesPerDay * 4
    return pagesPerDay // extra
  }

  for (const task of remainingTasks) {
    let pagesToSchedule = task.pages_assigned || 0
    const quota = getQuota(task.session_type)
    
    while (pagesToSchedule > 0) {
      const sessionQuota = 15
      const canDoInTask = Math.min(pagesToSchedule, sessionQuota, currentDayPagesLeft)
      
      if (canDoInTask > 0) {
        newTasks.push({
          ...task,
          id: undefined, // Will be generated or updated
          scheduled_date: currentDate.toISOString().split('T')[0],
          order_index: completedTasks.length + newTasks.length,
          pages_assigned: canDoInTask
        })
        pagesToSchedule -= canDoInTask
        currentDayPagesLeft -= canDoInTask
      }

      if (currentDayPagesLeft <= 0 && pagesToSchedule > 0) {
        currentDate = addDays(currentDate, 1)
        currentDayPagesLeft = quota
      }
    }
    
    // Check if this was the last part of an objective to count for restFreq?
    // Hard to track without more data. For now, let's just shift existing blocks.
  }

  return [...completedTasks, ...newTasks]
}
