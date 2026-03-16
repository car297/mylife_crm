export type RelationshipType = 'friend' | 'work' | 'family' | 'other'

export interface Contact {
  id: number
  name: string
  email: string | null
  phone: string | null
  company: string | null
  relationship: RelationshipType
  tags: string | null
  follow_up_date: string | null
  created_at: string
  updated_at: string
}

export interface Note {
  id: number
  contact_id: number
  content: string
  created_at: string
}

export type ContactInput = Omit<Contact, 'id' | 'created_at' | 'updated_at'>

// Phase 2 types

export interface Habit {
  id: number
  name: string
  emoji: string | null
  created_at: string
}

export interface HabitWithStatus extends Habit {
  completed: boolean
  last7: boolean[]
}

export interface MoodLog {
  id: number
  mood: number
  note: string | null
  date: string
  created_at: string
}

export type GoalStatus = 'active' | 'completed' | 'abandoned'

export interface Goal {
  id: number
  title: string
  description: string | null
  target_date: string | null
  status: GoalStatus
  progress_override: number | null
  created_at: string
  updated_at: string
}

export interface GoalMilestone {
  id: number
  goal_id: number
  title: string
  description: string | null
  due_date: string | null
  completed: number  // 0 | 1
  created_at: string
}

export interface GoalEntry {
  id: number
  goal_id: number
  content: string
  created_at: string
}

// Phase 3 types

export type BookStatus = 'want_to_read' | 'reading' | 'finished' | 'abandoned'

export interface Book {
  id: number
  title: string
  author: string | null
  genre: string | null
  total_pages: number | null
  current_page: number
  status: BookStatus
  rating: number | null
  started_at: string | null
  finished_at: string | null
  created_at: string
  updated_at: string
}

export interface BookNote {
  id: number
  book_id: number
  content: string
  page: number | null
  created_at: string
}

export interface ReadingStats {
  total_finished: number
  finished_this_year: number
  avg_rating: number | null
  total_pages_read: number
  by_year: { year: number; count: number }[]
  by_genre: { genre: string; count: number }[]
  by_status: { status: string; count: number }[]
}
