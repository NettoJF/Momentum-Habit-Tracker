import type { Activity } from '@shared/types'
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { useAction } from '@/lib/data'
import { shortDate } from '@/lib/format'
import { useFeedback } from './Feedback'
import { FormActions, Modal } from './Modal'

const NotesContext = createContext<((activity: Activity) => void) | null>(null)

export function useOpenNote() {
  const open = useContext(NotesContext)
  if (!open) throw new Error('useOpenNote precisa do NotesProvider.')
  return open
}

/** Conclusão com convite para anotar: a anotação é sempre opcional. */
export function useCompletion() {
  const openNote = useOpenNote()
  const { showToast } = useFeedback()
  const invite = (activity: Activity): void => {
    if (!activity.completedAt) return
    showToast({
      message: `${activity.goalTitle}: concluída!`,
      action: { label: activity.note ? 'Ver anotação' : 'Anotar', onClick: () => openNote(activity) }
    })
  }
  const toggle = useAction(
    (activity: Activity) => window.api.activities.setCompleted(activity.id, !activity.completedAt),
    invite
  )
  const completeToday = useAction((goalId: number) => window.api.activities.completeToday(goalId), invite)
  return { toggle, completeToday }
}

export function NotesProvider({ children }: { children: ReactNode }) {
  const [activity, setActivity] = useState<Activity | null>(null)
  const { hideToast } = useFeedback()
  const open = useCallback(
    (next: Activity) => {
      // O convite guarda a atividade como estava; deixá-lo na tela permitiria salvar por cima da anotação nova.
      hideToast()
      setActivity(next)
    },
    [hideToast]
  )
  return (
    <NotesContext value={open}>
      {children}
      {activity && <NoteModal activity={activity} onClose={() => setActivity(null)} />}
    </NotesContext>
  )
}

function NoteModal({ activity, onClose }: { activity: Activity; onClose: () => void }) {
  const [note, setNote] = useState(activity.note)
  const save = useAction(() => window.api.activities.setNote(activity.id, note), onClose)
  return (
    <Modal title="Anotação" onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(undefined)
        }}
      >
        <p className="text-muted text-sm">{activity.goalTitle} · {shortDate(activity.scheduledDate)}</p>
        <textarea
          aria-label="Anotação"
          rows={6}
          maxLength={2000}
          className="field resize-none"
          placeholder="O que você fez? O que aprendeu?"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <FormActions onClose={onClose} busy={save.isPending} />
      </form>
    </Modal>
  )
}
