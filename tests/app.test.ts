import type { GoalCreate } from '@shared/schemas'
import type { Activity } from '@shared/types'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createContainer } from '../src/main/container'
import { Database } from '../src/main/database/connection'
import { migrate } from '../src/main/database/migrator'

let db: Database
let now: Date
let notified: Activity[]
let launch: boolean[]
let app: ReturnType<typeof createContainer>

const at = (date: string, time = '12:00'): void => {
  now = new Date(`${date}T${time}:00`)
}
const goal = (input: Partial<GoalCreate> = {}) =>
  app.goalService.create({
    title: 'Estudar React', description: '', icon: 'code', year: 2026, durationMinutes: 60, timesPerWeek: 4, ...input
  })
const done = (goalId: number, scheduledDate: string) => {
  const { id } = app.activityService.create({ goalId, scheduledDate, durationMinutes: 60, reminderTime: null })
  return app.activityService.setCompleted(id, true)
}

beforeEach(() => {
  db = new Database(':memory:')
  migrate(db)
  at('2026-06-01') // segunda-feira
  notified = []
  launch = []
  app = createContainer(db, {
    now: () => now,
    notify: (activity) => notified.push(activity),
    applyLaunchAtLogin: (enabled) => launch.push(enabled)
  })
})
afterEach(() => db.close())

describe('migrations', () => {
  it('pode rodar de novo sem efeito', () => {
    goal()
    migrate(db)
    expect(app.goalService.list(2026)).toHaveLength(1)
  })
})

describe('metas', () => {
  it('cria, edita e recusa ano passado', () => {
    const created = goal()
    expect(created).toMatchObject({ timesPerWeek: 4, startDate: '2026-06-01', archivedAt: null })
    expect(goal({ year: 2027 }).startDate).toBe('2027-01-04')
    expect(() => goal({ year: 2025 })).toThrow('já passou')
  })

  it('mudar a frequência preserva as semanas anteriores', () => {
    const { id, ...current } = goal()
    at('2026-06-10')
    app.goalService.update(id, { ...current, timesPerWeek: 2 })
    expect(app.statsService.week('2026-06-01').target).toBe(4)
    expect(app.statsService.week('2026-06-08').target).toBe(2)
    expect(app.goalService.get(id).timesPerWeek).toBe(2)
  })

  it('só apaga metas sem conclusões', () => {
    const kept = goal()
    done(kept.id, '2026-06-01')
    expect(() => app.goalService.remove(kept.id)).toThrow('Arquive-a')
    const removed = goal()
    app.goalService.remove(removed.id)
    expect(app.goalService.list(2026).map((item) => item.id)).toEqual([kept.id])
  })

  it('arquivar mantém o passado e zera a cobrança dali em diante', () => {
    const { id } = goal()
    done(id, '2026-06-01')
    at('2026-06-10')
    app.goalService.setArchived(id, true)
    const { weeks } = app.statsService.year(2026)
    expect(weeks.find((week) => week.weekStart === '2026-06-01')).toMatchObject({ done: 1, target: 4 })
    expect(weeks.find((week) => week.weekStart === '2026-06-08')?.target).toBe(0)
    expect(() => app.activityService.completeToday(id)).toThrow('arquivada')
  })
})

describe('atividades', () => {
  it('conclui com anotação e desfaz', () => {
    const activity = done(goal().id, '2026-06-01')
    expect(app.activityService.setNote(activity.id, 'Aprendi hooks').note).toBe('Aprendi hooks')
    expect(app.activityService.listCompleted(2026)).toHaveLength(1)
    app.activityService.setCompleted(activity.id, false)
    expect(app.activityService.listCompleted(2026)).toHaveLength(0)
  })

  it('não conclui no futuro nem agenda fora do ano da meta', () => {
    const { id } = goal()
    expect(() => done(id, '2026-06-02')).toThrow('futura')
    expect(() => done(id, '2027-01-04')).toThrow('2026')
  })

  it('completeToday usa a planejada antes de criar outra', () => {
    const { id } = goal()
    const planned = app.activityService.create({
      goalId: id, scheduledDate: '2026-06-01', durationMinutes: 30, reminderTime: null
    })
    expect(app.activityService.completeToday(id).id).toBe(planned.id)
    expect(app.activityService.completeToday(id).id).not.toBe(planned.id)
    expect(app.activityService.listByWeek('2026-06-01')).toHaveLength(2)
  })
})

describe('estatísticas', () => {
  it('exceder uma meta não compensa outra', () => {
    const extra = goal({ timesPerWeek: 1 })
    goal({ timesPerWeek: 1 })
    done(extra.id, '2026-06-01')
    done(extra.id, '2026-06-01')
    expect(app.statsService.week('2026-06-01')).toMatchObject({ done: 1, target: 2, percent: 50 })
    expect(app.statsService.year(2026).done).toBe(2)
  })

  it('a primeira semana só cobra os dias que restavam', () => {
    at('2026-06-06') // sábado
    goal({ timesPerWeek: 4 })
    expect(app.statsService.week('2026-06-06').target).toBe(2)
    expect(app.statsService.week('2026-06-08').target).toBe(4)
  })

  it('soma o ano da criação até a última semana', () => {
    at('2026-12-28')
    const { id } = goal({ timesPerWeek: 2 })
    done(id, '2026-12-28')
    expect(app.statsService.year(2026)).toMatchObject({ done: 1, minutes: 60, percent: 50, perfectWeeks: 0 })
  })

  it('conta dias seguidos sem quebrar por hoje', () => {
    const { id } = goal()
    at('2026-06-04')
    done(id, '2026-06-01')
    done(id, '2026-06-02')
    done(id, '2026-06-03')
    expect(app.statsService.week('2026-06-04').streakDays).toBe(3)
    done(id, '2026-06-04')
    expect(app.statsService.week('2026-06-04').streakDays).toBe(4)
    at('2026-06-06')
    expect(app.statsService.week('2026-06-06').streakDays).toBe(0)
  })

  it('funciona sem nenhuma meta', () => {
    expect(app.statsService.week('2026-06-01')).toMatchObject({ target: 0, percent: 0, goals: [] })
  })
})

describe('lembretes', () => {
  const schedule = (reminderTime: string) =>
    app.activityService.create({ goalId: goal().id, scheduledDate: '2026-06-01', durationMinutes: 60, reminderTime })

  it('dispara uma vez, no horário', () => {
    schedule('12:05')
    app.reminderScheduler.tick()
    expect(notified).toHaveLength(0)
    at('2026-06-01', '12:06')
    app.reminderScheduler.tick()
    app.reminderScheduler.tick()
    expect(notified).toHaveLength(1)
  })

  it('ignora horários passados, concluídas e lembretes desligados', () => {
    schedule('11:00')
    const completed = schedule('12:05')
    app.activityService.setCompleted(completed.id, true)
    schedule('12:10')
    at('2026-06-01', '12:08')
    app.reminderScheduler.tick()
    app.settingsService.update({ userName: '', remindersEnabled: false, launchAtLogin: false })
    at('2026-06-01', '12:11')
    app.reminderScheduler.tick()
    expect(notified).toHaveLength(0)
  })
})

describe('configurações', () => {
  it('persiste e só mexe no início do Windows quando muda', () => {
    app.settingsService.update({ userName: 'Ana', remindersEnabled: true, launchAtLogin: true })
    app.settingsService.update({ userName: 'Bia', remindersEnabled: true, launchAtLogin: true })
    expect(app.settingsService.get().userName).toBe('Bia')
    expect(launch).toEqual([true])
  })
})
