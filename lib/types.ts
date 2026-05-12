export interface Profile {
  id: string
  display_name: string | null
  start_date: string
  end_date: string
  daily_hours: number
  max_extra_hours: number
  current_streak: number
  total_objectives_completed: number
  rest_days_earned: number
  created_at: string
  updated_at: string
}

export interface Specialty {
  id: string
  name: string
  color: string
  icon: string | null
  created_at: string
}

export interface Objective {
  id: string
  specialty_id: string
  day: 'J-1' | 'J-2'
  objective_number: number
  title: string
  page_count: number
  pdf_url: string | null
  drive_link: string | null
  created_at: string
  specialty?: Specialty
}

export interface UserObjectiveProgress {
  id: string
  user_id: string
  objective_id: string
  session_1_completed: boolean
  session_1_date: string | null
  session_2_completed: boolean
  session_2_date: string | null
  session_3_completed: boolean
  session_3_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
  objective?: Objective
}

export interface StudySession {
  id: string
  user_id: string
  objective_id: string | null
  session_type: 'session_1' | 'session_2' | 'session_3' | null
  start_time: string
  end_time: string | null
  duration_minutes: number | null
  date: string
  created_at: string
}

export interface DailyPlan {
  id: string
  user_id: string
  date: string
  is_rest_day: boolean
  planned_hours: number
  actual_hours: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface DailyObjective {
  id: string
  daily_plan_id: string
  objective_id: string
  session_type: 'session_1' | 'session_2' | 'session_3'
  order_index: number
  completed: boolean
  created_at: string
  objective?: Objective
}

export type SessionType = 'session_1' | 'session_2' | 'session_3'

export const SESSION_LABELS: Record<SessionType, string> = {
  session_1: 'Lecture resumes',
  session_2: 'Apprentissage 1',
  session_3: 'Apprentissage 2',
}

export const SESSION_DESCRIPTIONS: Record<SessionType, string> = {
  session_1: 'Premiere lecture des resumes du cours',
  session_2: 'Premier passage en mode apprentissage actif',
  session_3: 'Deuxieme passage pour consolider',
}
