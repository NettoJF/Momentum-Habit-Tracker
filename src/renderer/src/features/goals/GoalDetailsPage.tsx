import type { Activity } from '@shared/types'
import { Archive, ArchiveRestore, ArrowLeft, CalendarDays, ChartNoAxesColumn, Clock, Pencil, Trash2, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ActivityRow } from '@/components/ActivityRow'
import { ConfirmModal } from '@/components/Modal'
import { Button, Card, EmptyState, GoalBadge, IconButton, ProgressBar } from '@/components/ui'
import { useAction, useGoal, useGoalActivities, useYearSummary } from '@/lib/data'
import { duration } from '@/lib/format'
import { GoalModal } from './GoalModal'

export function GoalDetailsPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const { data: goal, error } = useGoal(id)
  const { data: activities = [] } = useGoalActivities(id)
  const { data: year } = useYearSummary(goal?.year ?? 0, Boolean(goal))
  const [tab, setTab] = useState<'pending' | 'history'>('pending')
  const [modal, setModal] = useState<'edit' | 'remove' | null>(null)
  const archive = useAction((archived: boolean) => window.api.goals.setArchived(id, archived))
  // Sai da página antes de atualizar os dados, para não consultar uma meta que já não existe.
  const remove = useAction(() => window.api.goals.remove(id), () => void navigate('/metas', { replace: true }))

  if (!goal) return error ? <EmptyState title="Meta não encontrada" text="Ela pode ter sido apagada." /> : null

  const progress = year?.goals.find((item) => item.goal.id === id)
  const pending = activities.filter((activity) => !activity.completedAt).reverse()
  const completed = activities.filter((activity) => activity.completedAt)
  const visible = tab === 'pending' ? pending : completed

  return (
    <>
      <div className="mb-6 flex items-center gap-2">
        <Link to="/metas" className="hover:bg-cream -ml-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold">
          <ArrowLeft size={18} /> Metas de {goal.year}
        </Link>
        <div className="ml-auto flex gap-1">
          <IconButton label="Editar meta" onClick={() => setModal('edit')}>
            <Pencil size={18} />
          </IconButton>
          <IconButton
            label={goal.archivedAt ? 'Reativar meta' : 'Arquivar meta'} disabled={archive.isPending}
            onClick={() => archive.mutate(!goal.archivedAt)}
          >
            {goal.archivedAt ? <ArchiveRestore size={18} /> : <Archive size={18} />}
          </IconButton>
          {completed.length === 0 && (
            <IconButton label="Apagar meta" onClick={() => setModal('remove')}>
              <Trash2 size={18} />
            </IconButton>
          )}
        </div>
      </div>

      <div className="mb-6 flex items-center gap-5">
        <GoalBadge icon={goal.icon} large />
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight break-words">{goal.title}</h1>
          {goal.description && <p className="text-muted mt-1 break-words">{goal.description}</p>}
          {goal.archivedAt && <p className="text-ember mt-1 text-sm font-semibold">Arquivada</p>}
        </div>
      </div>

      <Card className="mb-6 p-6">
        <div className="mb-5 grid grid-cols-3 gap-4">
          <Fact icon={CalendarDays} label="Frequência" value={`${goal.timesPerWeek}x por semana`} />
          <Fact icon={Clock} label="Duração" value={`${duration(goal.durationMinutes)} por sessão`} />
          <Fact
            icon={ChartNoAxesColumn} label="Progresso no ano"
            value={progress ? `${progress.percent}% (${progress.done} de ${progress.target})` : '–'}
          />
        </div>
        <ProgressBar percent={progress?.percent ?? 0} label="Progresso no ano" />
      </Card>

      <div role="tablist" className="border-line mb-2 flex gap-6 border-b">
        <Tab active={tab === 'pending'} onClick={() => setTab('pending')}>Atividades ({pending.length})</Tab>
        <Tab active={tab === 'history'} onClick={() => setTab('history')}>Histórico ({completed.length})</Tab>
      </div>
      {visible.length ? (
        <ul className="divide-line divide-y">
          {visible.map((activity: Activity) => <ActivityRow key={activity.id} activity={activity} showDate />)}
        </ul>
      ) : tab === 'pending' ? (
        <EmptyState title="Nada planejado" text="Escolha os dias em que vai se dedicar a esta meta.">
          <Button onClick={() => void navigate('/planejamento')}>Ir para o Planejamento</Button>
        </EmptyState>
      ) : (
        <EmptyState title="Nenhuma atividade concluída" text="O que você concluir aparece aqui, com suas anotações." />
      )}

      {modal === 'edit' && <GoalModal year={goal.year} goal={goal} onClose={() => setModal(null)} />}
      {modal === 'remove' && (
        <ConfirmModal
          title="Apagar meta?" confirm="Apagar" busy={remove.isPending}
          text={`"${goal.title}" e suas atividades planejadas serão apagadas. Não dá para desfazer.`}
          onConfirm={() => remove.mutate(undefined)} onClose={() => setModal(null)}
        />
      )}
    </>
  )
}

function Fact({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={20} className="text-brand mt-0.5 shrink-0" />
      <div>
        <p className="text-muted text-sm">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  )
}

function Tab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button" role="tab" aria-selected={active} onClick={onClick}
      className={`-mb-px border-b-2 px-1 py-2.5 text-sm font-semibold ${active ? 'border-brand' : 'text-muted border-transparent'}`}
    >
      {children}
    </button>
  )
}
