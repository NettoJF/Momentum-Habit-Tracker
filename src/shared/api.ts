import type { ActivityCreate, ActivityUpdate, GoalCreate, GoalUpdate } from './schemas'
import type { Activity, Goal, Settings, WeekSummary, YearSummary } from './types'

/** Contrato entre a tela e o processo principal, exposto em `window.api`. */
export interface Api {
  goals: {
    list(year: number): Promise<Goal[]>
    get(id: number): Promise<Goal>
    create(input: GoalCreate): Promise<Goal>
    update(id: number, input: GoalUpdate): Promise<Goal>
    setArchived(id: number, archived: boolean): Promise<Goal>
    /** Só para metas sem nenhuma atividade concluída. */
    remove(id: number): Promise<void>
  }
  activities: {
    listByWeek(date: string): Promise<Activity[]>
    listByGoal(goalId: number): Promise<Activity[]>
    listCompleted(year: number): Promise<Activity[]>
    create(input: ActivityCreate): Promise<Activity>
    update(id: number, input: ActivityUpdate): Promise<Activity>
    setCompleted(id: number, completed: boolean): Promise<Activity>
    setNote(id: number, note: string): Promise<Activity>
    /** Conclui a atividade de hoje da meta, criando-a se não havia uma planejada. */
    completeToday(goalId: number): Promise<Activity>
    remove(id: number): Promise<void>
  }
  stats: {
    week(date: string): Promise<WeekSummary>
    year(year: number): Promise<YearSummary>
  }
  settings: {
    get(): Promise<Settings>
    update(input: Settings): Promise<Settings>
  }
  /** Avisa quando um lembrete é clicado. Retorna a função que cancela a escuta. */
  onOpenPlanning(listener: (date: string) => void): () => void
}

export type IpcResult<T> = { ok: true; data: T } | { ok: false; message: string }
export const OPEN_PLANNING = 'navigation:open-planning'
