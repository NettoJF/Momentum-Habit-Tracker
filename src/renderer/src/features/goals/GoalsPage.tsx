import type { GoalProgress } from '@shared/types'
import { weekYear } from '@shared/week'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button, Card, EmptyState, GoalBadge, PageHeader, ProgressBar, Stepper } from '@/components/ui'
import { useYearSummary } from '@/lib/data'
import { duration } from '@/lib/format'
import { useToday } from '@/lib/useToday'
import { GoalModal } from './GoalModal'

export function GoalsPage() {
  const currentYear = weekYear(useToday())
  const [year, setYear] = useState(currentYear)
  const [creating, setCreating] = useState(false)
  const { data } = useYearSummary(year)
  const active = data?.goals.filter(({ goal }) => !goal.archivedAt) ?? []
  const archived = data?.goals.filter(({ goal }) => goal.archivedAt) ?? []
  const canCreate = year >= currentYear

  return (
    <>
      <PageHeader title="Metas" subtitle="O que você quer construir neste ano.">
        <Stepper
          label={String(year)} previousLabel="Ano anterior" nextLabel="Próximo ano"
          onPrevious={() => setYear(year - 1)} onNext={() => setYear(year + 1)}
        />
        {canCreate && (
          <Button onClick={() => setCreating(true)}>
            <Plus size={17} /> Nova meta
          </Button>
        )}
      </PageHeader>

      {data && active.length === 0 && (
        <Card>
          <EmptyState
            title={`Nenhuma meta ativa em ${year}`}
            text={canCreate ? 'Crie uma meta e diga quantas vezes por semana quer se dedicar a ela.' : 'Este ano já passou.'}
          >
            {canCreate && <Button onClick={() => setCreating(true)}>Criar meta</Button>}
          </EmptyState>
        </Card>
      )}
      <GoalGrid items={active} />
      {archived.length > 0 && (
        <>
          <h2 className="mt-8 mb-3 font-bold">Arquivadas</h2>
          <GoalGrid items={archived} />
        </>
      )}
      {creating && <GoalModal year={year} onClose={() => setCreating(false)} />}
    </>
  )
}

function GoalGrid({ items }: { items: GoalProgress[] }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {items.map(({ goal, percent, done, target }) => (
        <Link key={goal.id} to={`/metas/${goal.id}`} draggable={false} className="rounded-2xl">
          <Card className="hover:border-ember/50 h-full p-5 transition">
            <div className="mb-4 flex items-center gap-3">
              <GoalBadge icon={goal.icon} />
              <div className="min-w-0">
                <h3 className="truncate font-semibold">{goal.title}</h3>
                <p className="text-muted text-sm">{goal.timesPerWeek}x por semana · {duration(goal.durationMinutes)}</p>
              </div>
            </div>
            <ProgressBar percent={percent} label={`Progresso de ${goal.title} no ano`} />
            <p className="text-muted mt-2 flex justify-between text-xs">
              <span>{done} de {target} no ano</span>
              <span className="text-cocoa font-semibold">{percent}%</span>
            </p>
          </Card>
        </Link>
      ))}
    </div>
  )
}
