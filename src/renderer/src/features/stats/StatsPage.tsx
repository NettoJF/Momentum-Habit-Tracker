import { weekStart, weekYear } from '@shared/week'
import { useState } from 'react'
import { Button, Card, EmptyState, PageHeader, ProgressBar, Stepper } from '@/components/ui'
import { useYearSummary } from '@/lib/data'
import { duration } from '@/lib/format'
import { useToday } from '@/lib/useToday'
import { WeeklyChart, WeeklyTable } from './WeeklyChart'

export function StatsPage() {
  const today = useToday()
  const currentYear = weekYear(today)
  const [year, setYear] = useState(currentYear)
  const [showTable, setShowTable] = useState(false)
  const { data } = useYearSummary(year)

  return (
    <>
      <PageHeader title="Estatísticas" subtitle="Como o seu ano está andando.">
        <Stepper
          label={String(year)} previousLabel="Ano anterior" nextLabel="Próximo ano" disabledNext={year >= currentYear}
          onPrevious={() => setYear(year - 1)} onNext={() => setYear(year + 1)}
        />
      </PageHeader>
      {data && data.goals.length === 0 && (
        <Card>
          <EmptyState title={`Sem dados em ${year}`} text="As estatísticas aparecem quando houver metas neste ano." />
        </Card>
      )}
      {data && data.goals.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-4">
            <Tile value={`${data.percent}%`} label="do ano cumprido" />
            <Tile value={String(data.done)} label="atividades concluídas" />
            <Tile value={duration(data.minutes)} label="de dedicação" />
            <Tile value={String(data.perfectWeeks)} label="semanas 100%" />
          </div>
          <Card className="p-6">
            <div className="mb-8 flex items-start justify-between">
              <div>
                <h2 className="font-bold">Cumprimento por semana</h2>
                <p className="text-muted text-sm">
                  {year === currentYear ? 'Semanas do ano. A atual está em laranja.' : 'Semanas do ano.'}
                </p>
              </div>
              <Button variant="secondary" onClick={() => setShowTable(!showTable)}>
                {showTable ? 'Ver gráfico' : 'Ver tabela'}
              </Button>
            </div>
            {showTable ? <WeeklyTable weeks={data.weeks} /> : <WeeklyChart weeks={data.weeks} currentWeek={weekStart(today)} />}
          </Card>
          <Card className="p-6">
            <h2 className="mb-4 font-bold">Progresso por meta no ano</h2>
            <ul className="space-y-4">
              {data.goals.map(({ goal, percent, done, target }) => (
                <li key={goal.id} className="grid grid-cols-[12rem_1fr_7rem] items-center gap-4 text-sm">
                  <span className="truncate font-semibold" title={goal.title}>
                    {goal.title}{goal.archivedAt && ' (arquivada)'}
                  </span>
                  <ProgressBar percent={percent} label={`Progresso de ${goal.title}`} />
                  <span className="text-right tabular-nums">
                    {percent}% <span className="text-muted">({done}/{target})</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </>
  )
}

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <Card className="p-5">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-muted text-sm">{label}</p>
    </Card>
  )
}
