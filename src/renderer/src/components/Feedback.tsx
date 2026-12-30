import { X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

interface Toast {
  message: string
  tone?: 'error'
  action?: { label: string; onClick: () => void }
}

const FeedbackContext = createContext<{ showToast: (toast: Toast) => void; hideToast: () => void } | null>(null)

export function useFeedback() {
  const context = useContext(FeedbackContext)
  if (!context) throw new Error('useFeedback precisa do FeedbackProvider.')
  return context
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const showToast = useCallback((next: Toast) => setToast(next), [])
  const hideToast = useCallback(() => setToast(null), [])
  const value = useMemo(() => ({ showToast, hideToast }), [showToast, hideToast])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <FeedbackContext value={value}>
      {children}
      <div role="status" className="fixed right-6 bottom-6 z-50">
        {toast && (
          <div
            className={`flex items-center gap-4 rounded-xl px-4 py-3 text-sm text-white shadow-lg ${toast.tone === 'error' ? 'bg-danger' : 'bg-cocoa'}`}
          >
            {toast.message}
            {toast.action && (
              <button
                className="text-cream font-semibold underline underline-offset-4"
                onClick={() => {
                  toast.action?.onClick()
                  setToast(null)
                }}
              >
                {toast.action.label}
              </button>
            )}
            <button aria-label="Fechar aviso" onClick={hideToast}>
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </FeedbackContext>
  )
}
