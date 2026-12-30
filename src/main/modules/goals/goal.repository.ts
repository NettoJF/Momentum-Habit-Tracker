import type { GoalUpdate } from '@shared/schemas'
import type { Goal, GoalIcon, GoalTarget } from '@shared/types'
import type { Database } from '../../database/connection'
import type { GoalDao, GoalRow } from './goal.dao'

export interface NewGoal extends GoalUpdate {
  year: number
  startDate: string
  fromWeek: string
  createdAt: string
}

export interface GoalRepository {
  findByYear(year: number): Goal[]
  findById(id: number): Goal | undefined
  findTargetsByYear(year: number): GoalTarget[]
  create(goal: NewGoal): number
  update(id: number, goal: GoalUpdate, fromWeek: string): void
  setArchivedAt(id: number, archivedAt: string | null): void
  remove(id: number): void
}

const toGoal = (row: GoalRow): Goal => ({
  id: row.id,
  title: row.title,
  description: row.description,
  icon: row.icon as GoalIcon,
  year: row.year,
  startDate: row.start_date,
  durationMinutes: row.duration_minutes,
  timesPerWeek: row.times_per_week,
  archivedAt: row.archived_at
})

export class SqliteGoalRepository implements GoalRepository {
  constructor(
    private readonly dao: GoalDao,
    private readonly db: Database
  ) {}

  findByYear(year: number): Goal[] {
    return this.dao.findByYear(year).map(toGoal)
  }

  findById(id: number): Goal | undefined {
    const row = this.dao.findById(id)
    return row && toGoal(row)
  }

  findTargetsByYear(year: number): GoalTarget[] {
    return this.dao.findTargetsByYear(year).map((row) => ({
      goalId: row.goal_id,
      fromWeek: row.from_week,
      timesPerWeek: row.times_per_week
    }))
  }

  create(goal: NewGoal): number {
    return this.db.transaction(() => {
      const id = this.dao.insert(
        {
          title: goal.title,
          description: goal.description,
          icon: goal.icon,
          year: goal.year,
          start_date: goal.startDate,
          duration_minutes: goal.durationMinutes
        },
        goal.createdAt
      )
      this.dao.upsertTarget({ goal_id: id, from_week: goal.fromWeek, times_per_week: goal.timesPerWeek })
      return id
    })
  }

  update(id: number, goal: GoalUpdate, fromWeek: string): void {
    this.db.transaction(() => {
      this.dao.update({
        id,
        title: goal.title,
        description: goal.description,
        icon: goal.icon,
        duration_minutes: goal.durationMinutes
      })
      if (this.dao.findById(id)?.times_per_week !== goal.timesPerWeek) {
        this.dao.upsertTarget({ goal_id: id, from_week: fromWeek, times_per_week: goal.timesPerWeek })
      }
    })
  }

  setArchivedAt(id: number, archivedAt: string | null): void {
    this.dao.updateArchivedAt(id, archivedAt)
  }

  remove(id: number): void {
    this.dao.delete(id)
  }
}
