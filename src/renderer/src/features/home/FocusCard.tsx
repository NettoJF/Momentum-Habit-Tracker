import { Coffee } from 'lucide-react'

export function FocusCard() {
  return (
    <aside className="border-line bg-cream relative h-80 overflow-hidden rounded-2xl border p-6">
      <Coffee size={38} className="text-brand mb-5" />
      <p className="text-lg leading-snug font-bold">
        Foco hoje,
        <br />
        evolução sempre.
      </p>
      <svg viewBox="0 0 240 130" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-32 w-full" aria-hidden>
        <path d="M0 70 Q50 15 110 60 T240 35 V130 H0Z" className="fill-ember/25" />
        <path d="M0 100 Q70 45 130 85 T240 65 V130 H0Z" className="fill-brand/45" />
        <path d="M0 118 Q80 85 150 110 T240 95 V130 H0Z" className="fill-brand" />
      </svg>
    </aside>
  )
}
