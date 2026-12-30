import type { ActivityCreate, ActivityUpdate } from '@shared/schemas'
import type { Activity, Goal } from '@shared/types'
import { firstWeekStart, toLocalDate, toLocalTime, weekEnd, weekStart, weekYear, addDays } from '@shared/week'
import type { Clock } from '../../clock'
import { AppError } from '../../errors'
import type { GoalRepository } from '../goals/goal.repository'
import type { ActivityRepository, ActivitySchedule } from './activity.repository'

export class ActivityService {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly goals: Pick<GoalRepository, 'findById'>,
    private readonly now: Clock
  ) {}

  listByWeek(date: string): Activity[] {
    return this.activities.findBetween(weekStart(date), weekEnd(date))
  }

  listByGoal(goalId: number): Activity[] {
    return this.activities.findByGoal(goalId)
  }

  listCompleted(year: number): Activity[] {
    return this.activities.findCompletedBetween(firstWeekStart(year), addDays(firstWeekStart(year + 1), -1))
  }

  create({ goalId, ...schedule }: ActivityCreate): Activity {
    this.assertFits(this.activeGoal(goalId), schedule.scheduledDate)
    return this.get(this.activities.create(goalId, this.withReminderState(schedule)))
  }

  update(id: number, schedule: ActivityUpdate): Activity {
    const activity = this.get(id)
    const goal = this.goals.findById(activity.goalId)
    if (goal) this.assertFits(goal, schedule.scheduledDate)
    if (activity.completedAt) this.assertNotFuture(schedule.scheduledDate)
    this.activities.updateSchedule(id, this.withReminderState(schedule))
    return this.get(id)
  }

  setCompleted(id: number, completed: boolean): Activity {
    const activity = this.get(id)
    if (completed) this.assertNotFuture(activity.scheduledDate)
    this.activities.setCompletedAt(id, completed ? this.now().toISOString() : null)
    return this.get(id)
  }

  setNote(id: number, note: string): Activity {
    this.get(id)
    this.activities.setNote(id, note)
    return this.get(id)
  }

  completeToday(goalId: number): Activity {
    const goal = this.activeGoal(goalId)
    const today = toLocalDate(this.now())
    const planned = this.activities
      .findBetween(today, today)
      .find((activity) => activity.goalId === goalId && !activity.completedAt)
    const activity =
      planned ??
      this.create({ goalId, scheduledDate: today, durationMinutes: goal.durationMinutes, reminderTime: null })
    return this.setCompleted(activity.id, true)
  }

  remove(id: number): void {
    this.get(id)
    this.activities.remove(id)
  }

  private get(id: number): Activity {
    const activity = this.activities.findById(id)
    if (!activity) throw new AppError('Atividade não encontrada.')
    return activity
  }

  private activeGoal(id: number): Goal {
    const goal = this.goals.findById(id)
    if (!goal) throw new AppError('Meta não encontrada.')
    if (goal.archivedAt) throw new AppError('Esta meta está arquivada.')
    return goal
  }

  private assertFits(goal: Goal, date: string): void {
    if (weekYear(date) !== goal.year) throw new AppError(`Esta meta é de ${goal.year}. Escolha uma semana desse ano.`)
  }

  private assertNotFuture(date: string): void {
    if (date > toLocalDate(this.now())) throw new AppError('Ainda não dá para concluir uma atividade futura.')
  }

  /** Um horário que já passou não deve disparar um aviso imediato. */
  private withReminderState(schedule: ActivityUpdate): ActivitySchedule {
    const now = this.now()
    const isPast =
      schedule.reminderTime !== null &&
      `${schedule.scheduledDate} ${schedule.reminderTime}` <= `${toLocalDate(now)} ${toLocalTime(now)}`
    return { ...schedule, remindedAt: isPast ? now.toISOString() : null }
  }
}
