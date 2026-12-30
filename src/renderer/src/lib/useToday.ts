import { toLocalDate } from '@shared/week'
import { useEffect, useState } from 'react'

/** Data de hoje, atualizada quando o dia vira: o app pode ficar dias aberto na bandeja. */
export function useToday(): string {
  const [today, setToday] = useState(() => toLocalDate(new Date()))
  useEffect(() => {
    const refresh = (): void => setToday(toLocalDate(new Date()))
    const timer = setInterval(refresh, 30_000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  return today
}
