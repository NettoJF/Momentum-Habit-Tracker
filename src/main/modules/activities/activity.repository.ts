import type { ActivityUpdate } from '@shared/schemas'
import type { Activity, GoalIcon } from '@shared/types'
import type { ActivityDao, ActivityRow, ActivityScheduleRow } from './activity.dao'

/** `remindedAt` preenchido significa que o lembrete não deve mais disparar. */
export type ActivitySchedule = ActivityUpdate & { remindedAt: string | null }

export interface ActivityRepository {
  findById(id: number): Activity | undefined
  findBetween(from: string, to: string): Activity[]
  findByGoal(goalId: number): Activity[]
  findCompletedBetween(from: string, to: string): Activity[]
  findCompletedDatesDesc(until: string): string[]
  findDueReminders(date: string, time: string): Activity[]
  create(goalId: number, schedule: ActivitySchedule): number
  updateSchedule(id: number, schedule: ActivitySchedule): void
  setCompletedAt(id: number, completedAt: string | null): void
  setNote(id: number, note: string): void
  markReminded(id: number, remindedAt: string): void
  remove(id: number): void
}

const toActivity = (row: ActivityRow): Activity => ({
  id: row.id,
  goalId: row.goal_id,
  goalTitle: row.goal_title,
  goalIcon: row.goal_icon as GoalIcon,
  scheduledDate: row.scheduled_date,
  durationMinutes: row.duration_minutes,
  completedAt: row.completed_at,
  note: row.note,
  reminderTime: row.reminder_time
})

const toScheduleRow = (schedule: ActivitySchedule): ActivityScheduleRow => ({
  scheduled_date: schedule.scheduledDate,
  duration_minutes: schedule.durationMinutes,
  reminder_time: schedule.reminderTime,
  reminded_at: schedule.remindedAt
})

export class SqliteActivityRepository implements ActivityRepository {
  constructor(private readonly dao: ActivityDao) {}

  findById(id: number): Activity | undefined {
    const row = this.dao.findById(id)
    return row && toActivity(row)
  }

  findBetween(from: string, to: string): Activity[] {
    return this.dao.findBetween(from, to).map(toActivity)
  }

  findByGoal(goalId: number): Activity[] {
    return this.dao.findByGoal(goalId).map(toActivity)
  }

  findCompletedBetween(from: string, to: string): Activity[] {
    return this.dao.findCompletedBetween(from, to).map(toActivity)
  }

  findCompletedDatesDesc(until: string): string[] {
    return this.dao.findCompletedDatesDesc(until).map((row) => row.scheduled_date)
  }

  findDueReminders(date: string, time: string): Activity[] {
    return this.dao.findDueReminders(date, time).map(toActivity)
  }

  create(goalId: number, schedule: ActivitySchedule): number {
    return this.dao.insert(goalId, toScheduleRow(schedule))
  }

  updateSchedule(id: number, schedule: ActivitySchedule): void {
    this.dao.updateSchedule(id, toScheduleRow(schedule))
  }

  setCompletedAt(id: number, completedAt: string | null): void {
    this.dao.updateCompletedAt(id, completedAt)
  }

  setNote(id: number, note: string): void {
    this.dao.updateNote(id, note)
  }

  markReminded(id: number, remindedAt: string): void {
    this.dao.updateRemindedAt(id, remindedAt)
  }

  remove(id: number): void {
    this.dao.delete(id)
  }
}
