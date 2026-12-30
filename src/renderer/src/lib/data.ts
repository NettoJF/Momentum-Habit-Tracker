import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useFeedback } from '@/components/Feedback'

const { api } = window

export const useGoals = (year: number) =>
  useQuery({ queryKey: ['goals', year], queryFn: () => api.goals.list(year), placeholderData: keepPreviousData })
export const useGoal = (id: number) => useQuery({ queryKey: ['goal', id], queryFn: () => api.goals.get(id) })
export const useWeekActivities = (weekStart: string) =>
  useQuery({
    queryKey: ['activities', 'week', weekStart],
    queryFn: () => api.activities.listByWeek(weekStart),
    placeholderData: keepPreviousData
  })
export const useGoalActivities = (goalId: number) =>
  useQuery({ queryKey: ['activities', 'goal', goalId], queryFn: () => api.activities.listByGoal(goalId) })
export const useCompleted = (year: number) =>
  useQuery({ queryKey: ['activities', 'completed', year], queryFn: () => api.activities.listCompleted(year) })
export const useWeekSummary = (weekStart: string, today: string) =>
  useQuery({
    // `today` entra na chave porque a sequência de dias muda quando o dia vira.
    queryKey: ['stats', 'week', weekStart, today],
    queryFn: () => api.stats.week(weekStart),
    placeholderData: keepPreviousData
  })
export const useYearSummary = (year: number, enabled = true) =>
  useQuery({
    queryKey: ['stats', 'year', year],
    queryFn: () => api.stats.year(year),
    placeholderData: keepPreviousData,
    enabled
  })
export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: () => api.settings.get() })

/**
 * Grava algo e avisa todas as telas. O banco é local e rápido, então invalidar tudo
 * é mais simples e seguro do que mapear quais consultas cada gravação afeta.
 */
export function useAction<Input, Output>(
  action: (input: Input) => Promise<Output>,
  onSuccess?: (output: Output) => void
) {
  const client = useQueryClient()
  const { showToast } = useFeedback()
  return useMutation({
    mutationFn: action,
    onSuccess: (output) => {
      onSuccess?.(output)
      void client.invalidateQueries()
    },
    onError: (error) => showToast({ message: error.message, tone: 'error' })
  })
}
