import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button, IconButton } from './ui'

/** Renderize só quando aberto. O <dialog> nativo já cuida de foco e da tecla Esc. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    // Por padrão o foco iria para o botão de fechar.
    dialog?.querySelector<HTMLElement>('form :is(input, textarea, select)')?.focus()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="bg-paper text-cocoa w-full max-w-md rounded-2xl p-6 shadow-2xl"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 id={titleId} className="text-lg font-bold">{title}</h2>
        <IconButton label="Fechar" onClick={onClose}>
          <X size={18} />
        </IconButton>
      </div>
      {children}
    </dialog>
  )
}

export function FormActions({ onClose, busy, submit = 'Salvar' }: { onClose: () => void; busy: boolean; submit?: string }) {
  return (
    <div className="flex justify-end gap-3 pt-2">
      <Button variant="secondary" onClick={onClose}>Cancelar</Button>
      <Button type="submit" disabled={busy}>{submit}</Button>
    </div>
  )
}

export function ConfirmModal({
  title, text, confirm, busy, onConfirm, onClose
}: {
  title: string
  text: string
  confirm: string
  busy: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-muted mb-5 text-sm">{text}</p>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button variant="danger" disabled={busy} onClick={onConfirm}>{confirm}</Button>
      </div>
    </Modal>
  )
}
