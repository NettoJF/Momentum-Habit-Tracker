import type { Activity, Goal, GoalProgress, GoalTarget, WeekSummary, YearSummary } from '@shared/types'
import { addDays, diffDays, toLocalDate, weekEnd, weekNumber, weekStart, weekYear, weeksOfYear } from '@shared/week'
import type { Clock } from '../../clock'
import type { ActivityRepository } from '../activities/activity.repository'
import type { GoalRepository } from '../goals/goal.repository'

// Arredonda para baixo: 100% só aparece quando nada ficou pendente.
const percent = (done: number, target: number): number => (target === 0 ? 0 : Math.floor((done / target) * 100))

/** Quantas vezes a meta era esperada na semana. Zero fora do período em que esteve ativa. */
export function expectedInWeek(goal: Goal, targets: GoalTarget[], week: string): number {
  if (week < weekStart(goal.startDate) || weekYear(week) !== goal.year) return 0
  if (goal.archivedAt && week >= weekStart(goal.archivedAt)) return 0
  const target = targets.findLast((item) => item.goalId === goal.id && item.fromWeek <= week)
  // Na primeira semana só contam os dias que restavam quando a meta foi criada.
  const availableDays = Math.min(7, diffDays(goal.startDate, weekEnd(week)) + 1)
  return Math.min(target?.timesPerWeek ?? 0, availableDays)
}

export function streakDays(completedDatesDesc: string[], today: string): number {
  // Hoje ainda sem conclusão não quebra a sequência.
  let expected = completedDatesDesc[0] === today ? today : addDays(today, -1)
  let streak = 0
  for (const date of completedDatesDesc) {
    if (date !== expected) break
    streak++
    expected = addDays(expected, -1)
  }
  return streak
}

export class StatsService {
  constructor(
    private readonly goals: Pick<GoalRepository, 'findByYear' | 'findTargetsByYear'>,
    private readonly activities: Pick<ActivityRepository, 'findCompletedBetween' | 'findCompletedDatesDesc'>,
    private readonly now: Clock
  ) {}

  week(date: string): WeekSummary {
    const start = weekStart(date)
    const { weeks, goals } = this.progress(weekYear(start), [start])
    const today = toLocalDate(this.now())
    const { done, target, percent: weekPercent } = weeks[0]!
    return {
      weekStart: start,
      done,
      target,
      percent: weekPercent,
      streakDays: streakDays(this.activities.findCompletedDatesDesc(today), today),
      goals: goals.filter(({ goal }) => !goal.archivedAt)
    }
  }

  year(year: number): YearSummary {
    const { weeks, goals, completed } = this.progress(year, weeksOfYear(year))
    const target = goals.reduce((sum, item) => sum + item.target, 0)
    return {
      year,
      weeks,
      goals,
      done: completed.length,
      minutes: completed.reduce((sum, activity) => sum + activity.durationMinutes, 0),
      percent: percent(goals.reduce((sum, item) => sum + Math.min(item.done, item.target), 0), target),
      perfectWeeks: weeks.filter((week) => week.percent === 100).length
    }
  }

  /** O excedente de uma meta nunca compensa outra meta nem outra semana. */
  private progress(year: number, weekStarts: string[]) {
    const goals = this.goals.findByYear(year)
    const targets = this.goals.findTargetsByYear(year)
    const completed = this.activities.findCompletedBetween(weekStarts[0]!, weekEnd(weekStarts.at(-1)!))
    const counts = countByGoalAndWeek(completed)
    const totals = new Map<number, { done: number; target: number }>(goals.map((goal) => [goal.id, { done: 0, target: 0 }]))

    const weeks = weekStarts.map((start) => {
      let done = 0
      let target = 0
      for (const goal of goals) {
        const expected = expectedInWeek(goal, targets, start)
        const counted = Math.min(counts.get(`${goal.id}:${start}`) ?? 0, expected)
        const total = totals.get(goal.id)!
        total.done += counted
        total.target += expected
        done += counted
        target += expected
      }
      return { weekStart: start, week: weekNumber(start), done, target, percent: percent(done, target) }
    })

    const progress: GoalProgress[] = goals.map((goal) => {
      const total = totals.get(goal.id)!
      return { goal, ...total, percent: percent(total.done, total.target) }
    })
    return { weeks, goals: progress, completed }
  }
}

function countByGoalAndWeek(activities: Activity[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const activity of activities) {
    const key = `${activity.goalId}:${weekStart(activity.scheduledDate)}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}
