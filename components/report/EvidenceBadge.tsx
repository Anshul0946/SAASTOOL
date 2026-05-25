import React from 'react'
import type { DataMode } from '@/lib/cqi/types'

type EvidenceBadgeProps = {
  mode: DataMode
}

export default function EvidenceBadge({ mode }: EvidenceBadgeProps) {
  const config = {
    full: {
      label: 'FULL EVIDENCE',
      bg: 'bg-[color:var(--color-success-dim)]',
      border: 'border-[color:var(--color-success)]',
      text: 'text-[color:var(--color-success)]',
    },
    partial: {
      label: 'PARTIAL EVIDENCE',
      bg: 'bg-[color:var(--color-warning-dim)]',
      border: 'border-[color:var(--color-warning)]',
      text: 'text-[color:var(--color-warning)]',
    },
    simulated: {
      label: 'SIMULATION MODE',
      bg: 'bg-[color:var(--color-danger-dim)]',
      border: 'border-[color:var(--color-danger)]',
      text: 'text-[color:var(--color-danger)]',
    },
  }[mode]

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold tracking-[0.12em] font-mono',
        config.bg,
        config.border,
        config.text,
      ].join(' ')}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
      {config.label}
    </span>
  )
}
