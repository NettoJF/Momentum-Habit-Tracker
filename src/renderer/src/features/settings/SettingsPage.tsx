import type { Settings } from '@shared/types'
import { useState } from 'react'
import { useFeedback } from '@/components/Feedback'
import { Button, Card, Field, PageHeader } from '@/components/ui'
import { useAction, useSettings } from '@/lib/data'

export function SettingsPage() {
  const { data } = useSettings()
  return (
    <>
      <PageHeader title="Configurações" subtitle="Deixe o app do seu jeito." />
      {data && <SettingsForm saved={data} />}
    </>
  )
}

function SettingsForm({ saved }: { saved: Settings }) {
  const [draft, setDraft] = useState(saved)
  const { showToast } = useFeedback()
  const save = useAction(
    () => window.api.settings.update(draft),
    () => showToast({ message: 'Configurações salvas.' })
  )
  return (
    <Card className="max-w-xl p-6">
      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(undefined)
        }}
      >
        <Field label="Como quer ser chamado?">
          <input
            className="field" maxLength={40} placeholder="Seu nome"
            value={draft.userName} onChange={(event) => setDraft({ ...draft, userName: event.target.value })}
          />
        </Field>
        <Toggle
          label="Lembretes" text="Avisa no horário definido em cada atividade, mesmo com a janela fechada. As notificações precisam estar ativadas no Windows."
          checked={draft.remindersEnabled} onChange={(remindersEnabled) => setDraft({ ...draft, remindersEnabled })}
        />
        <Toggle
          label="Iniciar com o Windows" text="Abre direto na bandeja, ao lado do relógio, para não perder lembretes."
          checked={draft.launchAtLogin} onChange={(launchAtLogin) => setDraft({ ...draft, launchAtLogin })}
        />
        <Button type="submit" disabled={save.isPending}>Salvar</Button>
      </form>
    </Card>
  )
}

function Toggle({
  label, text, checked, onChange
}: { label: string; text: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        <span className="text-muted block text-sm">{text}</span>
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span
        aria-hidden
        className="bg-track peer-checked:bg-brand peer-focus-visible:outline-ember relative h-6 w-11 shrink-0 rounded-full transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5"
      />
    </label>
  )
}
