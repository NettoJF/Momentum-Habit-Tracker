import type { GoalCreate, GoalUpdate } from '@shared/schemas'
import type { Goal } from '@shared/types'
import { firstWeekStart, toLocalDate, weekStart, weekYear } from '@shared/week'
import type { Clock } from '../../clock'
import { AppError } from '../../errors'
import type { ActivityRepository } from '../activities/activity.repository'
import type { GoalRepository } from './goal.repository'

export class GoalService {
  constructor(
    private readonly goals: GoalRepository,
    private readonly activities: Pick<ActivityRepository, 'findByGoal'>,
    private readonly now: Clock
  ) {}

  list(year: number): Goal[] {
    return this.goals.findByYear(year)
  }

  get(id: number): Goal {
    const goal = this.goals.findById(id)
    if (!goal) throw new AppError('Meta não encontrada.')
    return goal
  }

  create(input: GoalCreate): Goal {
    const today = toLocalDate(this.now())
    const currentYear = weekYear(today)
    if (input.year < currentYear) throw new AppError('Não é possível criar metas para um ano que já passou.')
    const startDate = input.year === currentYear ? today : firstWeekStart(input.year)
    const id = this.goals.create({
      ...input,
      startDate,
      fromWeek: weekStart(startDate),
      createdAt: this.now().toISOString()
    })
    return this.get(id)
  }

  /** Uma nova frequência vale da semana atual em diante; as anteriores ficam como estavam. */
  update(id: number, input: GoalUpdate): Goal {
    const goal = this.get(id)
    const currentWeek = weekStart(toLocalDate(this.now()))
    const firstWeek = weekStart(goal.startDate)
    this.goals.update(id, input, currentWeek > firstWeek ? currentWeek : firstWeek)
    return this.get(id)
  }

  setArchived(id: number, archived: boolean): Goal {
    this.get(id)
    this.goals.setArchivedAt(id, archived ? toLocalDate(this.now()) : null)
    return this.get(id)
  }

  remove(id: number): void {
    this.get(id)
    if (this.activities.findByGoal(id).some((activity) => activity.completedAt)) {
      throw new AppError('Esta meta já tem atividades concluídas. Arquive-a para manter o histórico.')
    }
    this.goals.remove(id)
  }
}
