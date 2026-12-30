import type { Activity } from '@shared/types'
import { Bell, NotebookPen, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ActivityModal } from '@/features/planning/ActivityModal'
import { useAction } from '@/lib/data'
import { duration, longDate } from '@/lib/format'
import { useToday } from '@/lib/useToday'
import { ConfirmModal } from './Modal'
import { useCompletion, useOpenNote } from './Notes'
import { CheckButton, GoalBadge, IconButton } from './ui'

/** Linha de atividade com todas as ações. Em listas de uma só meta, `showDate` troca o título pela data. */
export function ActivityRow({ activity, showDate }: { activity: Activity; showDate?: boolean }) {
  const today = useToday()
  const openNote = useOpenNote()
  const { toggle } = useCompletion()
  const [modal, setModal] = useState<'edit' | 'remove' | null>(null)
  const remove = useAction(() => window.api.activities.remove(activity.id), () => setModal(null))
  const completed = Boolean(activity.completedAt)
  const future = activity.scheduledDate > today
  const title = showDate ? longDate(activity.scheduledDate) : activity.goalTitle

  return (
    <li className="flex items-center gap-4 px-2 py-3">
      {!showDate && <GoalBadge icon={activity.goalIcon} />}
      <div className="min-w-0 flex-1">
        <p className={`truncate font-semibold ${showDate ? 'first-letter:uppercase' : ''}`}>{title}</p>
        <p className="text-muted flex items-center gap-2 text-sm">
          {duration(activity.durationMinutes)}
          {activity.reminderTime && (
            <span className="inline-flex items-center gap-1">
              <Bell size={13} /> {activity.reminderTime}
            </span>
          )}
        </p>
        {activity.note && <p className="mt-1 text-sm break-words whitespace-pre-line">{activity.note}</p>}
      </div>
      <div className="flex">
        <IconButton label={activity.note ? 'Editar anotação' : 'Anotar'} onClick={() => openNote(activity)}>
          <NotebookPen size={17} />
        </IconButton>
        <IconButton label="Editar atividade" onClick={() => setModal('edit')}>
          <Pencil size={17} />
        </IconButton>
        <IconButton label="Apagar atividade" onClick={() => setModal('remove')}>
          <Trash2 size={17} />
        </IconButton>
      </div>
      <CheckButton
        checked={completed} disabled={toggle.isPending || (future && !completed)}
        label={completed ? 'Desmarcar conclusão' : future ? 'Disponível no dia da atividade' : 'Concluir'}
        onClick={() => toggle.mutate(activity)}
      />
      {modal === 'edit' && (
        <ActivityModal activity={activity} date={activity.scheduledDate} onClose={() => setModal(null)} />
      )}
      {modal === 'remove' && (
        <ConfirmModal
          title="Apagar atividade?" confirm="Apagar" busy={remove.isPending}
          text={completed ? 'A conclusão e a anotação também serão apagadas. Não dá para desfazer.' : 'Ela sairá do seu planejamento.'}
          onConfirm={() => remove.mutate(undefined)} onClose={() => setModal(null)}
        />
      )}
    </li>
  )
}
