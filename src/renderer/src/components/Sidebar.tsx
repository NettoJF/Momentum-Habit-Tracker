import { weekNumber, weekStart } from '@shared/week'
import { CalendarDays, ChartColumn, House, Settings, Target, Trophy } from 'lucide-react'
import { NavLink } from 'react-router'
import { weekRange } from '@/lib/format'
import { useToday } from '@/lib/useToday'

const LINKS = [
  { to: '/', label: 'Início', icon: House },
  { to: '/metas', label: 'Metas', icon: Target },
  { to: '/planejamento', label: 'Planejamento', icon: CalendarDays },
  { to: '/feitos', label: 'Feitos', icon: Trophy },
  { to: '/estatisticas', label: 'Estatísticas', icon: ChartColumn },
  { to: '/configuracoes', label: 'Configurações', icon: Settings }
]

export function Sidebar() {
  const today = useToday()
  return (
    <aside className="bg-cocoa flex w-56 shrink-0 flex-col px-3 py-6 text-white">
      <div className="mb-8 flex items-center gap-3 px-3">
        <Target className="text-cream" size={28} />
        <span className="text-lg font-bold tracking-tight">FocusFlow</span>
      </div>
      <nav className="space-y-1">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            draggable={false}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand text-white' : 'text-white/75 hover:bg-white/8 hover:text-white'}`
            }
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto px-3 text-xs text-white/70">
        Semana {weekNumber(today)}
        <p className="mt-0.5 text-sm font-semibold text-white">{weekRange(weekStart(today))}</p>
      </div>
    </aside>
  )
}
