import { z } from 'zod'
import { GOAL_ICONS } from './types'
import { isValidDate } from './week'

export const idSchema = z.number().int().positive()
export const yearSchema = z.number().int().min(2000).max(2200)
export const dateSchema = z.string().refine(isValidDate, 'Data inválida.')

const title = z.string().trim().min(1, 'Dê um título para a meta.').max(80, 'Título muito longo (máx. 80).')
const description = z.string().trim().max(500, 'Descrição muito longa (máx. 500).')
const duration = z
  .number('Informe a duração em minutos.')
  .int('Use minutos inteiros.')
  .min(5, 'A duração mínima é de 5 minutos.')
  .max(720, 'A duração máxima é de 12 horas.')
const reminder = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Horário inválido.').nullable()

export const goalUpdateSchema = z.object({
  title,
  description,
  icon: z.enum(GOAL_ICONS),
  durationMinutes: duration,
  timesPerWeek: z.number().int().min(1, 'Use ao menos 1x por semana.').max(7, 'Use no máximo 7x por semana.')
})
export const goalCreateSchema = goalUpdateSchema.extend({ year: yearSchema })

export const activityUpdateSchema = z.object({
  scheduledDate: dateSchema,
  durationMinutes: duration,
  reminderTime: reminder
})
export const activityCreateSchema = activityUpdateSchema.extend({ goalId: idSchema })
export const noteSchema = z.string().trim().max(2000, 'Anotação muito longa (máx. 2000).')

export const settingsSchema = z.object({
  userName: z.string().trim().max(40, 'Nome muito longo (máx. 40).'),
  remindersEnabled: z.boolean(),
  launchAtLogin: z.boolean()
})

export type GoalUpdate = z.infer<typeof goalUpdateSchema>
export type GoalCreate = z.infer<typeof goalCreateSchema>
export type ActivityUpdate = z.infer<typeof activityUpdateSchema>
export type ActivityCreate = z.infer<typeof activityCreateSchema>
