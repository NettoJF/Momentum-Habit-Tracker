import type { Activity } from '@shared/types'
import { weekNumber, weekStart, weekYear } from '@shared/week'
import { NotebookPen } from 'lucide-react'
import { useState } from 'react'
import { useOpenNote } from '@/components/Notes'
import { Card, EmptyState, GoalBadge, IconButton, PageHeader, Stepper } from '@/components/ui'
import { useCompleted } from '@/lib/data'
import { duration, longDate, plural, weekRange } from '@/lib/format'
import { useToday } from '@/lib/useToday'

export function AchievementsPage() {
  const currentYear = weekYear(useToday())
  const [year, setYear] = useState(currentYear)
  const { data } = useCompleted(year)
  const openNote = useOpenNote()
  const weeks = Map.groupBy(data ?? [], (activity: Activity) => weekStart(activity.scheduledDate))

  return (
    <>
      <PageHeader title="Feitos" subtitle="Tudo o que você já concluiu, semana a semana.">
        <Stepper
          label={String(year)} previousLabel="Ano anterior" nextLabel="Próximo ano" disabledNext={year >= currentYear}
          onPrevious={() => setYear(year - 1)} onNext={() => setYear(year + 1)}
        />
      </PageHeader>
      {data?.length === 0 && (
        <Card>
          <EmptyState title={`Nenhum feito em ${year}`} text="Quando você concluir uma atividade, ela aparece aqui." />
        </Card>
      )}
      <div className="space-y-6">
        {[...weeks].map(([start, activities]) => (
          <section key={start}>
            <h2 className="mb-2 flex items-baseline gap-2 font-bold">
              Semana {weekNumber(start)}
              <span className="text-muted text-sm font-normal">
                {weekRange(start)} · {plural(activities.length, 'feito', 'feitos')}
              </span>
            </h2>
            <Card>
              <ul className="divide-line divide-y px-5">
                {activities.map((activity) => (
                  <li key={activity.id} className="flex items-start gap-4 py-4">
                    <GoalBadge icon={activity.goalIcon} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{activity.goalTitle}</p>
                      <p className="text-muted text-sm first-letter:uppercase">
                        {longDate(activity.scheduledDate)} · {duration(activity.durationMinutes)}
                      </p>
                      {activity.note && (
                        <p className="border-ember mt-2 border-l-2 pl-3 text-sm break-words whitespace-pre-line">{activity.note}</p>
                      )}
                    </div>
                    <IconButton label={activity.note ? 'Editar anotação' : 'Anotar'} onClick={() => openNote(activity)}>
                      <NotebookPen size={17} />
                    </IconButton>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        ))}
      </div>
    </>
  )
}
