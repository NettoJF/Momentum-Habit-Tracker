import { addDays, isValidDate, toLocalDate, weekDays, weekNumber, weekStart, weekYear, weeksOfYear } from '@shared/week'
import { describe, expect, it } from 'vitest'

describe('week', () => {
  it('começa na segunda e termina no domingo', () => {
    expect(weekStart('2026-12-28')).toBe('2026-12-28')
    expect(weekStart('2027-01-03')).toBe('2026-12-28')
    expect(weekDays('2026-12-30').at(-1)).toBe('2027-01-03')
  })

  it('trata a virada para 2027 como semana 53 de 2026', () => {
    expect([weekYear('2027-01-03'), weekNumber('2027-01-03')]).toEqual([2026, 53])
    expect([weekYear('2027-01-04'), weekNumber('2027-01-04')]).toEqual([2027, 1])
  })

  it('coloca o fim de dezembro no ano seguinte quando a quinta é de janeiro', () => {
    expect([weekYear('2024-12-30'), weekNumber('2024-12-30')]).toEqual([2025, 1])
  })

  it('conta 52 ou 53 semanas', () => {
    expect(weeksOfYear(2026)).toHaveLength(53)
    expect(weeksOfYear(2027)).toHaveLength(52)
  })

  it('valida datas reais e soma dias em ano bissexto', () => {
    expect(isValidDate('2026-02-29')).toBe(false)
    expect(isValidDate('2028-02-29')).toBe(true)
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
  })

  it('usa o dia local, mesmo perto da meia-noite', () => {
    expect(toLocalDate(new Date(2026, 11, 30, 23, 59))).toBe('2026-12-30')
  })
})
