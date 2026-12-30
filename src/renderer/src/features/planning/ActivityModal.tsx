import type { Activity } from '@shared/types'
import { weekYear } from '@shared/week'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FormActions, Modal } from '@/components/Modal'
import { Button, EmptyState, Field } from '@/components/ui'
import { useAction, useGoals } from '@/lib/data'

export function ActivityModal({ activity, date, onClose }: { activity?: Activity; date: string; onClose: () => void }) {
  const navigate = useNavigate()
  const { data } = useGoals(weekYear(date))
  const goals = data?.filter((goal) => !goal.archivedAt) ?? []
  const [pickedGoal, setPickedGoal] = useState<number>()
  const [scheduledDate, setScheduledDate] = useState(date)
  const [typedMinutes, setTypedMinutes] = useState<string>()
  const [reminder, setReminder] = useState(activity?.reminderTime ?? '')

  const goal = goals.find((item) => item.id === pickedGoal) ?? goals[0]
  // Até ser alterada, a duração acompanha a da meta escolhida.
  const minutes = typedMinutes ?? String(activity?.durationMinutes ?? goal?.durationMinutes ?? '')

  const save = useAction(async () => {
    const schedule = { scheduledDate, durationMinutes: Number(minutes), reminderTime: reminder || null }
    if (activity) return window.api.activities.update(activity.id, schedule)
    if (!goal) throw new Error('Escolha uma meta.')
    return window.api.activities.create({ ...schedule, goalId: goal.id })
  }, onClose)

  return (
    <Modal title={activity ? 'Editar atividade' : 'Adicionar atividade'} onClose={onClose}>
      {!activity && data && goals.length === 0 ? (
        <EmptyState title="Você ainda não tem metas" text="Toda atividade faz parte de uma meta. Crie a primeira para começar.">
          <Button onClick={() => { onClose(); void navigate('/metas') }}>Ir para Metas</Button>
        </EmptyState>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            save.mutate(undefined)
          }}
        >
          {activity ? (
            <p className="font-semibold">{activity.goalTitle}</p>
          ) : (
            <Field label="Meta">
              <select className="field" value={goal?.id} onChange={(event) => setPickedGoal(Number(event.target.value))}>
                {goals.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </Field>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Dia">
              <input
                type="date" required className="field"
                value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)}
              />
            </Field>
            <Field label="Duração (min)">
              <input
                type="number" required min={5} max={720} className="field"
                value={minutes} onChange={(event) => setTypedMinutes(event.target.value)}
              />
            </Field>
          </div>
          <Field label="Lembrete (opcional)">
            <input type="time" className="field" value={reminder} onChange={(event) => setReminder(event.target.value)} />
          </Field>
          <FormActions onClose={onClose} busy={save.isPending} submit={activity ? 'Salvar' : 'Adicionar'} />
        </form>
      )}
    </Modal>
  )
}
