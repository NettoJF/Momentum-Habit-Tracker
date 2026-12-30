export const GOAL_ICONS = [
  'target', 'book', 'code', 'dumbbell', 'music', 'brain', 'heart', 'pen', 'languages', 'wallet'
] as const
export type GoalIcon = (typeof GOAL_ICONS)[number]

export interface Goal {
  id: number
  title: string
  description: string
  icon: GoalIcon
  year: number
  startDate: string
  durationMinutes: number
  /** Frequência vigente (a mais recente). */
  timesPerWeek: number
  archivedAt: string | null
}

/** Frequência válida a partir de uma semana, até a próxima mudança. */
export interface GoalTarget {
  goalId: number
  fromWeek: string
  timesPerWeek: number
}

export interface Activity {
  id: number
  goalId: number
  goalTitle: string
  goalIcon: GoalIcon
  scheduledDate: string
  durationMinutes: number
  completedAt: string | null
  note: string
  reminderTime: string | null
}

export interface Settings {
  userName: string
  remindersEnabled: boolean
  launchAtLogin: boolean
}

export interface GoalProgress {
  goal: Goal
  done: number
  target: number
  percent: number
}

export interface WeekSummary {
  weekStart: string
  done: number
  target: number
  percent: number
  streakDays: number
  goals: GoalProgress[]
}

export interface YearWeek {
  weekStart: string
  week: number
  done: number
  target: number
  percent: number
}

export interface YearSummary {
  year: number
  weeks: YearWeek[]
  goals: GoalProgress[]
  done: number
  minutes: number
  percent: number
  /** Semanas em que todas as metas foram cumpridas. */
  perfectWeeks: number
}
