import type { Database } from '../../database/connection'

export interface ActivityRow {
  id: number
  goal_id: number
  goal_title: string
  goal_icon: string
  scheduled_date: string
  duration_minutes: number
  completed_at: string | null
  note: string
  reminder_time: string | null
}

export type ActivityScheduleRow = Pick<ActivityRow, 'scheduled_date' | 'duration_minutes' | 'reminder_time'> & {
  reminded_at: string | null
}

const SELECT = `
  SELECT a.id, a.goal_id, g.title AS goal_title, g.icon AS goal_icon, a.scheduled_date,
    a.duration_minutes, a.completed_at, a.note, a.reminder_time
  FROM activities a JOIN goals g ON g.id = a.goal_id`

export class ActivityDao {
  constructor(private readonly db: Database) {}

  findById(id: number): ActivityRow | undefined {
    return this.db.get(`${SELECT} WHERE a.id = ?`, id)
  }

  findBetween(from: string, to: string): ActivityRow[] {
    return this.db.all(
      `${SELECT} WHERE a.scheduled_date BETWEEN ? AND ?
       ORDER BY a.scheduled_date, a.reminder_time IS NULL, a.reminder_time, a.id`,
      from, to
    )
  }

  findByGoal(goalId: number): ActivityRow[] {
    return this.db.all(`${SELECT} WHERE a.goal_id = ? ORDER BY a.scheduled_date DESC, a.id DESC`, goalId)
  }

  findCompletedBetween(from: string, to: string): ActivityRow[] {
    return this.db.all(
      `${SELECT} WHERE a.completed_at IS NOT NULL AND a.scheduled_date BETWEEN ? AND ?
       ORDER BY a.scheduled_date DESC, a.completed_at DESC`,
      from, to
    )
  }

  findCompletedDatesDesc(until: string): { scheduled_date: string }[] {
    return this.db.all(
      `SELECT DISTINCT scheduled_date FROM activities
       WHERE completed_at IS NOT NULL AND scheduled_date <= ? ORDER BY scheduled_date DESC`,
      until
    )
  }

  findDueReminders(date: string, time: string): ActivityRow[] {
    return this.db.all(
      `${SELECT} WHERE a.scheduled_date = ? AND a.reminder_time <= ?
         AND a.completed_at IS NULL AND a.reminded_at IS NULL AND g.archived_at IS NULL
       ORDER BY a.reminder_time`,
      date, time
    )
  }

  insert(goalId: number, row: ActivityScheduleRow): number {
    return this.db.run(
      `INSERT INTO activities (goal_id, scheduled_date, duration_minutes, reminder_time, reminded_at)
       VALUES (?, ?, ?, ?, ?)`,
      goalId, row.scheduled_date, row.duration_minutes, row.reminder_time, row.reminded_at
    )
  }

  updateSchedule(id: number, row: ActivityScheduleRow): void {
    this.db.run(
      `UPDATE activities SET scheduled_date = ?, duration_minutes = ?, reminder_time = ?, reminded_at = ?
       WHERE id = ?`,
      row.scheduled_date, row.duration_minutes, row.reminder_time, row.reminded_at, id
    )
  }

  updateCompletedAt(id: number, completedAt: string | null): void {
    this.db.run('UPDATE activities SET completed_at = ? WHERE id = ?', completedAt, id)
  }

  updateNote(id: number, note: string): void {
    this.db.run('UPDATE activities SET note = ? WHERE id = ?', note, id)
  }

  updateRemindedAt(id: number, remindedAt: string): void {
    this.db.run('UPDATE activities SET reminded_at = ? WHERE id = ?', remindedAt, id)
  }

  delete(id: number): void {
    this.db.run('DELETE FROM activities WHERE id = ?', id)
  }
}
