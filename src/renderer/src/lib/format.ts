import { addDays } from '@shared/week'

const format = (date: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)).replace('.', '')

export const shortDate = (date: string): string => format(date, { day: '2-digit', month: '2-digit' })
export const weekday = (date: string): string => format(date, { weekday: 'short' })
export const longDate = (date: string): string => format(date, { weekday: 'long', day: 'numeric', month: 'long' })
const dayMonth = (date: string): string => format(date, { day: 'numeric', month: 'short' }).replace(' de ', ' ')

export const weekRange = (start: string): string => `${dayMonth(start)} – ${dayMonth(addDays(start, 6))}`

export function duration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest}min`
  return rest ? `${hours}h${String(rest).padStart(2, '0')}` : `${hours}h`
}

export const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`
