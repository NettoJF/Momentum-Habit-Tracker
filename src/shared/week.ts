/**
 * Datas são texto local `YYYY-MM-DD`. A aritmética usa UTC só como calendário neutro,
 * para que horário de verão e fuso nunca desloquem um dia.
 * Semanas seguem o padrão ISO: segunda a domingo, e pertencem ao ano da sua quinta-feira.
 */
const DAY_MS = 86_400_000

const toUtc = (date: string): Date => new Date(`${date}T00:00:00Z`)
const fromUtc = (date: Date): string => date.toISOString().slice(0, 10)
const pad = (value: number): string => String(value).padStart(2, '0')

export function toLocalDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function toLocalTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const parsed = toUtc(date)
  return !Number.isNaN(parsed.getTime()) && fromUtc(parsed) === date
}

export function addDays(date: string, days: number): string {
  return fromUtc(new Date(toUtc(date).getTime() + days * DAY_MS))
}

export function diffDays(from: string, to: string): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY_MS)
}

/** Segunda-feira da semana. */
export function weekStart(date: string): string {
  return addDays(date, -((toUtc(date).getUTCDay() + 6) % 7))
}

export function weekEnd(date: string): string {
  return addDays(weekStart(date), 6)
}

export function weekDays(date: string): string[] {
  const start = weekStart(date)
  return Array.from({ length: 7 }, (_, index) => addDays(start, index))
}

export function weekYear(date: string): number {
  return Number(addDays(weekStart(date), 3).slice(0, 4))
}

/** 4 de janeiro sempre está na semana 1. */
export function firstWeekStart(year: number): string {
  return weekStart(`${year}-01-04`)
}

export function weekNumber(date: string): number {
  return diffDays(firstWeekStart(weekYear(date)), weekStart(date)) / 7 + 1
}

/** Segundas-feiras de todas as semanas do ano (52 ou 53). */
export function weeksOfYear(year: number): string[] {
  const first = firstWeekStart(year)
  const total = diffDays(first, firstWeekStart(year + 1)) / 7
  return Array.from({ length: total }, (_, index) => addDays(first, index * 7))
}
