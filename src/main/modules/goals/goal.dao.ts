import type { Database } from '../../database/connection'

export interface GoalRow {
  id: number
  title: string
  description: string
  icon: string
  year: number
  start_date: string
  duration_minutes: number
  archived_at: string | null
  times_per_week: number
}

export interface GoalTargetRow {
  goal_id: number
  from_week: string
  times_per_week: number
}

const SELECT = `
  SELECT g.id, g.title, g.description, g.icon, g.year, g.start_date, g.duration_minutes, g.archived_at,
    (SELECT t.times_per_week FROM goal_targets t
      WHERE t.goal_id = g.id ORDER BY t.from_week DESC LIMIT 1) AS times_per_week
  FROM goals g`

export class GoalDao {
  constructor(private readonly db: Database) {}

  findByYear(year: number): GoalRow[] {
    return this.db.all(`${SELECT} WHERE g.year = ? ORDER BY g.archived_at IS NOT NULL, g.id`, year)
  }

  findById(id: number): GoalRow | undefined {
    return this.db.get(`${SELECT} WHERE g.id = ?`, id)
  }

  findTargetsByYear(year: number): GoalTargetRow[] {
    return this.db.all(
      `SELECT t.goal_id, t.from_week, t.times_per_week FROM goal_targets t
       JOIN goals g ON g.id = t.goal_id WHERE g.year = ? ORDER BY t.goal_id, t.from_week`,
      year
    )
  }

  insert(row: Omit<GoalRow, 'id' | 'archived_at' | 'times_per_week'>, createdAt: string): number {
    return this.db.run(
      `INSERT INTO goals (title, description, icon, year, start_date, duration_minutes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      row.title, row.description, row.icon, row.year, row.start_date, row.duration_minutes, createdAt
    )
  }

  update(row: Pick<GoalRow, 'id' | 'title' | 'description' | 'icon' | 'duration_minutes'>): void {
    this.db.run(
      'UPDATE goals SET title = ?, description = ?, icon = ?, duration_minutes = ? WHERE id = ?',
      row.title, row.description, row.icon, row.duration_minutes, row.id
    )
  }

  upsertTarget(row: GoalTargetRow): void {
    this.db.run(
      `INSERT INTO goal_targets (goal_id, from_week, times_per_week) VALUES (?, ?, ?)
       ON CONFLICT (goal_id, from_week) DO UPDATE SET times_per_week = excluded.times_per_week`,
      row.goal_id, row.from_week, row.times_per_week
    )
  }

  updateArchivedAt(id: number, archivedAt: string | null): void {
    this.db.run('UPDATE goals SET archived_at = ? WHERE id = ?', archivedAt, id)
  }

  delete(id: number): void {
    this.db.run('DELETE FROM goals WHERE id = ?', id)
  }
}
