import { GOAL_ICONS, type Goal, type GoalIcon } from '@shared/types'
import { useState } from 'react'
import { FormActions, Modal } from '@/components/Modal'
import { Field, ICONS } from '@/components/ui'
import { useAction } from '@/lib/data'

export function GoalModal({ year, goal, onClose }: { year: number; goal?: Goal; onClose: () => void }) {
  const [title, setTitle] = useState(goal?.title ?? '')
  const [description, setDescription] = useState(goal?.description ?? '')
  const [icon, setIcon] = useState<GoalIcon>(goal?.icon ?? 'target')
  const [timesPerWeek, setTimesPerWeek] = useState(goal?.timesPerWeek ?? 3)
  const [minutes, setMinutes] = useState(String(goal?.durationMinutes ?? 60))

  const save = useAction(() => {
    const input = { title, description, icon, timesPerWeek, durationMinutes: Number(minutes) }
    return goal ? window.api.goals.update(goal.id, input) : window.api.goals.create({ ...input, year })
  }, onClose)

  return (
    <Modal title={goal ? 'Editar meta' : `Nova meta de ${year}`} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(undefined)
        }}
      >
        <Field label="Título">
          <input
            required maxLength={80} className="field" placeholder="Ex.: Estudar React"
            value={title} onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
        <Field label="Descrição (opcional)">
          <textarea
            rows={2} maxLength={500} className="field resize-none" placeholder="Por que esta meta importa?"
            value={description} onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Ícone</legend>
          <div className="flex flex-wrap gap-2">
            {GOAL_ICONS.map((name) => {
              const { icon: Icon, label } = ICONS[name]
              return (
                <button
                  key={name} type="button" aria-label={label} title={label} aria-pressed={icon === name}
                  onClick={() => setIcon(name)}
                  className={`flex size-9 items-center justify-center rounded-lg border transition ${icon === name ? 'border-brand bg-brand text-white' : 'border-line bg-surface hover:bg-cream'}`}
                >
                  <Icon size={17} />
                </button>
              )
            })}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Frequência">
            <select className="field" value={timesPerWeek} onChange={(event) => setTimesPerWeek(Number(event.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7].map((times) => (
                <option key={times} value={times}>{times}x por semana</option>
              ))}
            </select>
          </Field>
          <Field label="Duração (min)">
            <input
              type="number" required min={5} max={720} className="field"
              value={minutes} onChange={(event) => setMinutes(event.target.value)}
            />
          </Field>
        </div>
        {goal && goal.timesPerWeek !== timesPerWeek && (
          <p className="bg-cream rounded-lg px-3 py-2 text-xs">
            A nova frequência vale desta semana em diante. As semanas anteriores não mudam.
          </p>
        )}
        <FormActions onClose={onClose} busy={save.isPending} submit={goal ? 'Salvar' : 'Criar meta'} />
      </form>
    </Modal>
  )
}
