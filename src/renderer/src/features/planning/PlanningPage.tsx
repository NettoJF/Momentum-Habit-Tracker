import type { Activity } from '@shared/types'
import { addDays, isValidDate, weekDays, weekNumber, weekStart, weekYear } from '@shared/week'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ActivityRow } from '@/components/ActivityRow'
import { Button, Card, EmptyState, PageHeader, Stepper } from '@/components/ui'
import { useWeekActivities } from '@/lib/data'
import { longDate, plural, shortDate, weekRange, weekday } from '@/lib/format'
import { useToday } from '@/lib/useToday'
import { ActivityModal } from './ActivityModal'

export function PlanningPage() {
  const today = useToday()
  const [params, setParams] = useSearchParams()
  const requested = params.get('data')
  const selected = requested && isValidDate(requested) ? requested : today
  const select = (date: string): void => setParams({ data: date }, { replace: true })
  const start = weekStart(selected)
  const { data } = useWeekActivities(start)
  const [adding, setAdding] = useState(false)
  const ofDay = data?.filter((activity) => activity.scheduledDate === selected) ?? []

  return (
    <>
      <PageHeader title="Planejamento da semana" subtitle={`Semana ${weekNumber(start)} de ${weekYear(start)} · ${weekRange(start)}`}>
        {selected !== today && <Button variant="secondary" onClick={() => select(today)}>Hoje</Button>}
        <Stepper
          label="Semana" previousLabel="Semana anterior" nextLabel="Próxima semana"
          onPrevious={() => select(addDays(selected, -7))} onNext={() => select(addDays(selected, 7))}
        />
      </PageHeader>

      <div className="mb-6 grid grid-cols-7 gap-2.5">
        {weekDays(start).map((date) => (
          <DayButton
            key={date} date={date} selected={date === selected} today={date === today}
            activities={data?.filter((activity) => activity.scheduledDate === date) ?? []}
            onClick={() => select(date)}
          />
        ))}
      </div>

      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between px-2">
          <h2 className="font-bold first-letter:uppercase">{longDate(selected)}</h2>
          <Button onClick={() => setAdding(true)}>
            <Plus size={17} /> Adicionar atividade
          </Button>
        </div>
        {ofDay.length > 0 ? (
          <ul className="divide-line divide-y">
            {ofDay.map((activity) => <ActivityRow key={activity.id} activity={activity} />)}
          </ul>
        ) : (
          data && <EmptyState title="Dia livre" text="Nenhuma atividade planejada para este dia." />
        )}
      </Card>
      {adding && <ActivityModal date={selected} onClose={() => setAdding(false)} />}
    </>
  )
}

function DayButton({
  date, selected, today, activities, onClick
}: { date: string; selected: boolean; today: boolean; activities: Activity[]; onClick: () => void }) {
  const done = activities.filter((activity) => activity.completedAt).length
  return (
    <button
      type="button" aria-pressed={selected} onClick={onClick}
      aria-label={`${longDate(date)}, ${plural(activities.length, 'atividade', 'atividades')}, ${plural(done, 'concluída', 'concluídas')}`}
      className={`rounded-xl border py-3 text-center transition ${selected ? 'border-brand bg-brand text-white' : `bg-surface hover:bg-cream ${today ? 'border-ember' : 'border-line'}`}`}
    >
      <span className="block text-sm font-semibold capitalize">{weekday(date)}</span>
      <span className={`block text-xs ${selected ? 'text-white/80' : 'text-muted'}`}>{shortDate(date)}</span>
      <span className="mt-1.5 block text-xs font-semibold tabular-nums">
        {activities.length ? `${done}/${activities.length}` : '–'}
      </span>
    </button>
  )
}
