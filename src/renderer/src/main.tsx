import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import { FeedbackProvider } from './components/Feedback'
import { NotesProvider } from './components/Notes'
import { Sidebar } from './components/Sidebar'
import { AchievementsPage } from './features/achievements/AchievementsPage'
import { GoalDetailsPage } from './features/goals/GoalDetailsPage'
import { GoalsPage } from './features/goals/GoalsPage'
import { HomePage } from './features/home/HomePage'
import { PlanningPage } from './features/planning/PlanningPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { StatsPage } from './features/stats/StatsPage'
import './styles.css'

// Banco local: não há rede para esperar nem falha passageira para repetir.
const client = new QueryClient({
  defaultOptions: { queries: { networkMode: 'always', retry: false }, mutations: { networkMode: 'always' } }
})

function App() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => window.api.onOpenPlanning((date) => void navigate(`/planejamento?data=${date}`)), [navigate])

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main key={pathname} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-8 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/metas" element={<GoalsPage />} />
            <Route path="/metas/:id" element={<GoalDetailsPage />} />
            <Route path="/planejamento" element={<PlanningPage />} />
            <Route path="/feitos" element={<AchievementsPage />} />
            <Route path="/estatisticas" element={<StatsPage />} />
            <Route path="/configuracoes" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <FeedbackProvider>
        <NotesProvider>
          <HashRouter>
            <App />
          </HashRouter>
        </NotesProvider>
      </FeedbackProvider>
    </QueryClientProvider>
  </StrictMode>
)
