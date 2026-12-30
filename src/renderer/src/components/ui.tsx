import type { GoalIcon as GoalIconName } from '@shared/types'
import {
  BookOpen, Brain, Check, ChevronLeft, ChevronRight, CodeXml, Dumbbell, Heart, Languages, Music, PenLine, Target, Wallet,
  type LucideIcon
} from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  secondary: 'border border-line bg-surface hover:bg-cream',
  danger: 'bg-danger text-white hover:opacity-90'
}

export function Button({
  variant = 'primary', className = '', ...props
}: ComponentProps<'button'> & { variant?: keyof typeof VARIANTS }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}

export function IconButton({ label, className = '', ...props }: ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`text-muted hover:bg-cream hover:text-cocoa inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition disabled:opacity-40 ${className}`}
      {...props}
    />
  )
}

export function Card({ className = '', ...props }: ComponentProps<'section'>) {
  return <section className={`border-line bg-surface shadow-card rounded-2xl border ${className}`} {...props} />
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-muted mt-1">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </header>
  )
}

export function Stepper({
  label, onPrevious, onNext, previousLabel, nextLabel, disabledNext
}: {
  label: string
  onPrevious: () => void
  onNext: () => void
  previousLabel: string
  nextLabel: string
  disabledNext?: boolean
}) {
  return (
    <div className="border-line bg-surface flex items-center rounded-xl border p-0.5">
      <IconButton label={previousLabel} onClick={onPrevious}>
        <ChevronLeft size={18} />
      </IconButton>
      <span className="min-w-14 px-1 text-center text-sm font-semibold tabular-nums">{label}</span>
      <IconButton label={nextLabel} onClick={onNext} disabled={disabledNext}>
        <ChevronRight size={18} />
      </IconButton>
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-semibold">{label}</span>
      {children}
    </label>
  )
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <p className="font-semibold">{title}</p>
      <p className="text-muted mt-1 mb-4 max-w-sm text-sm">{text}</p>
      {children}
    </div>
  )
}

export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="bg-track h-1.5 w-full overflow-hidden rounded-full"
    >
      <div className="bg-brand h-full rounded-full transition-[width] duration-500" style={{ width: `${percent}%` }} />
    </div>
  )
}

export function ProgressRing({ percent }: { percent: number }) {
  const radius = 26
  const length = 2 * Math.PI * radius
  return (
    <svg viewBox="0 0 64 64" className="size-14 -rotate-90" aria-hidden>
      <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="7" className="stroke-track" />
      {percent > 0 && (
        <circle
          cx="32" cy="32" r={radius} fill="none" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={length} strokeDashoffset={length * (1 - percent / 100)}
          className="stroke-ember transition-[stroke-dashoffset] duration-500"
        />
      )}
    </svg>
  )
}

export function CheckButton({ checked, label, ...props }: ComponentProps<'button'> & { checked: boolean; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      title={label}
      className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition disabled:cursor-default ${checked ? 'border-brand bg-brand text-white' : 'border-muted/50 enabled:hover:border-ember enabled:hover:bg-cream disabled:opacity-40'}`}
      {...props}
    >
      {checked && <Check size={15} strokeWidth={3} />}
    </button>
  )
}

export const ICONS: Record<GoalIconName, { icon: LucideIcon; label: string }> = {
  target: { icon: Target, label: 'Alvo' },
  book: { icon: BookOpen, label: 'Livro' },
  code: { icon: CodeXml, label: 'Código' },
  dumbbell: { icon: Dumbbell, label: 'Exercício' },
  music: { icon: Music, label: 'Música' },
  brain: { icon: Brain, label: 'Mente' },
  heart: { icon: Heart, label: 'Saúde' },
  pen: { icon: PenLine, label: 'Escrita' },
  languages: { icon: Languages, label: 'Idiomas' },
  wallet: { icon: Wallet, label: 'Finanças' }
}

export function GoalBadge({ icon, large }: { icon: GoalIconName; large?: boolean }) {
  const { icon: Icon } = ICONS[icon]
  return (
    <span
      className={`bg-cream text-brand inline-flex shrink-0 items-center justify-center ${large ? 'size-16 rounded-2xl' : 'size-10 rounded-xl'}`}
    >
      <Icon size={large ? 30 : 19} />
    </span>
  )
}
