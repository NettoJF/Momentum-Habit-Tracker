import type { GoalProgress } from '@shared/types'
import { weekNumber, weekStart, weekYear } from '@shared/week'
import { CalendarDays, CircleCheck, Flame, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useCompletion } from '@/components/Notes'
import { Button, Card, CheckButton, EmptyState, GoalBadge, PageHeader, ProgressBar, ProgressRing } from '@/components/ui'
import { GoalModal } from '@/features/goals/GoalModal'
import { useSettings, useWeekSummary } from '@/lib/data'
import { weekRange } from '@/lib/format'
import { useToday } from '@/lib/useToday'
import { FocusCard } from './FocusCard'

function greeting(): string {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Bom dia'
  return hour >= 12 && hour < 18 ? 'Boa tarde' : 'Boa noite'
}

export function HomePage() {
  const today = useToday()
  const start = weekStart(today)
  const { data: settings } = useSettings()
  const { data: week } = useWeekSummary(start, today)
  const [creating, setCreating] = useState(false)
  if (!week || !settings) return null

  return (
    <>
      <PageHeader
        title={`${greeting()}${settings.userName ? `, ${settings.userName}` : ''}!`}
        subtitle="Vamos tornar esta semana produtiva?"
      >
        <Link
          to="/planejamento"
          className="border-line bg-surface hover:bg-cream flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold"
        >
          <CalendarDays size={16} /> Semana {weekNumber(start)} · {weekRange(start)}
        </Link>
      </PageHeader>

      <div className="mb-6 grid grid-cols-3 gap-4">
        <Summary
          icon={<Bubble><CircleCheck size={26} /></Bubble>} value={`${week.done} de ${week.target}`}
          label="atividades concluídas"
        />
        <Summary icon={<ProgressRing percent={week.percent} />} value={`${week.percent}%`} label="da semana" />
        <Summary
          icon={<Bubble><Flame size={26} /></Bubble>} value={`${week.streakDays} ${week.streakDays === 1 ? 'dia' : 'dias'}`}
          label="no ritmo"
        />
      </div>

      <div className="grid grid-cols-[1fr_15rem] items-start gap-4">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between px-2">
            <h2 className="font-bold">Suas metas da semana</h2>
            <Button onClick={() => setCreating(true)}>
              <Plus size={17} /> Nova meta
            </Button>
          </div>
          {week.goals.length ? (
            <ul className="divide-line divide-y">
              {week.goals.map((item) => <GoalRow key={item.goal.id} item={item} />)}
            </ul>
          ) : (
            <EmptyState title="Comece pela primeira meta" text="Defina algo para este ano e quantas vezes por semana quer praticar." />
          )}
        </Card>
        <FocusCard />
      </div>
      {creating && <GoalModal year={weekYear(today)} onClose={() => setCreating(false)} />}
    </>
  )
}

function GoalRow({ item: { goal, done, target, percent } }: { item: GoalProgress }) {
  const { completeToday } = useCompletion()
  const reached = target > 0 && done >= target
  return (
    <li className="flex items-center gap-4 px-2 py-3">
      <GoalBadge icon={goal.icon} />
      <Link to={`/metas/${goal.id}`} className="min-w-0 flex-1 rounded hover:underline">
        <span className="block truncate font-semibold">{goal.title}</span>
        <span className="text-muted block text-sm">{done} de {target} na semana</span>
      </Link>
      <div className="w-2/5">
        <ProgressBar percent={percent} label={`Progresso de ${goal.title} na semana`} />
      </div>
      <CheckButton
        checked={reached} disabled={reached || completeToday.isPending}
        label={reached ? 'Meta da semana cumprida' : `Registrar ${goal.title} como feita hoje`}
        onClick={() => completeToday.mutate(goal.id)}
      />
    </li>
  )
}

function Summary({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      {icon}
      <div>
        <p className="text-xl font-bold">{value}</p>
        <p className="text-muted text-sm">{label}</p>
      </div>
    </Card>
  )
}

function Bubble({ children }: { children: ReactNode }) {
  return <span className="bg-cream text-brand flex size-14 items-center justify-center rounded-full">{children}</span>
}
