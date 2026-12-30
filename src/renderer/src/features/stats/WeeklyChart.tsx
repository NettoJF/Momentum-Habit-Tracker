import type { YearWeek } from '@shared/types'
import { useState } from 'react'
import { weekRange } from '@/lib/format'

/** Percentual cumprido em cada semana do ano, com uma única série. */
export function WeeklyChart({ weeks, currentWeek }: { weeks: YearWeek[]; currentWeek: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const active = activeIndex === null ? undefined : weeks[activeIndex]
  return (
    <div className="flex gap-3" onMouseLeave={() => setActiveIndex(null)}>
      <div className="text-muted flex h-44 flex-col justify-between text-right text-xs leading-none tabular-nums" aria-hidden>
        <span>100%</span>
        <span>50%</span>
        <span>0%</span>
      </div>
      <div className="relative flex-1">
        <div className="border-line absolute inset-x-0 top-0 h-44 border-y" aria-hidden>
          <div className="border-line absolute inset-x-0 top-1/2 border-t" />
        </div>
        <div
          className="relative flex h-44" role="img"
          aria-label="Gráfico de barras com o percentual cumprido por semana. Os valores estão na tabela."
        >
          {weeks.map((week, index) => (
            <div
              key={week.weekStart} onMouseEnter={() => setActiveIndex(index)}
              className={`flex h-full flex-1 items-end px-px ${activeIndex === index ? 'bg-cream' : ''}`}
            >
              <div
                className={`w-full rounded-t ${week.weekStart === currentWeek ? 'bg-ember' : 'bg-brand'}`}
                style={{ height: `${week.percent}%` }}
              />
            </div>
          ))}
        </div>
        <div className="text-muted mt-1.5 flex text-xs tabular-nums" aria-hidden>
          {weeks.map((week) => (
            <span key={week.weekStart} className="flex w-0 flex-1 justify-center">
              {week.week === 1 || week.week % 10 === 0 ? week.week : ''}
            </span>
          ))}
        </div>
        {active && activeIndex !== null && (
          <div
            className="bg-cocoa pointer-events-none absolute -top-2 z-10 rounded-lg px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg"
            style={{
              left: `${((activeIndex + 0.5) / weeks.length) * 100}%`,
              transform: `translate(${activeIndex < 8 ? '0' : activeIndex > weeks.length - 9 ? '-100%' : '-50%'}, -100%)`
            }}
          >
            <p className="text-sm font-bold">{active.target ? `${active.percent}%` : 'Sem metas'}</p>
            <p>Semana {active.week} · {weekRange(active.weekStart)}</p>
            {active.target > 0 && <p>{active.done} de {active.target} atividades</p>}
          </div>
        )}
      </div>
    </div>
  )
}

export function WeeklyTable({ weeks }: { weeks: YearWeek[] }) {
  const rows = weeks.filter((week) => week.target > 0)
  return (
    <div className="max-h-56 overflow-y-auto">
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="bg-surface text-muted sticky top-0">
          <tr>
            <th className="py-2 font-semibold">Semana</th>
            <th className="font-semibold">Período</th>
            <th className="font-semibold">Concluídas</th>
            <th className="font-semibold">Cumprido</th>
          </tr>
        </thead>
        <tbody className="divide-line divide-y">
          {rows.map((week) => (
            <tr key={week.weekStart}>
              <td className="py-2">{week.week}</td>
              <td>{weekRange(week.weekStart)}</td>
              <td>{week.done} de {week.target}</td>
              <td>{week.percent}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
