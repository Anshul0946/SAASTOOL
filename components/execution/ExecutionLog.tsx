import React from 'react'

export type LogStep = {
  label: string
  status: 'pending' | 'active' | 'done' | 'failed'
}

type ExecutionLogProps = {
  status: 'idle' | 'running' | 'success' | 'error'
  steps?: LogStep[]
}

const DEFAULT_STEPS: LogStep[] = [
  { label: 'Validating store domain', status: 'pending' },
  { label: 'Crawling Shopify storefront & catalog', status: 'pending' },
  { label: 'Executing NIM LLM data normalization', status: 'pending' },
  { label: 'Running CQI scoring engines', status: 'pending' },
]

export default function ExecutionLog({ status, steps }: ExecutionLogProps) {
  const currentSteps = steps || DEFAULT_STEPS

  const getGlyph = (stepStatus: LogStep['status']) => {
    switch (stepStatus) {
      case 'active':
        return <span className="text-cqi-accent font-mono animate-pulse">●</span>
      case 'done':
        return <span className="text-cqi-success font-mono">✓</span>
      case 'failed':
        return <span className="text-cqi-danger font-mono">✗</span>
      case 'pending':
      default:
        return <span className="text-cqi-muted/40 font-mono">○</span>
    }
  }

  const getStepClass = (stepStatus: LogStep['status']) => {
    switch (stepStatus) {
      case 'active':
        return 'text-cqi-text font-medium'
      case 'done':
        return 'text-cqi-muted'
      case 'failed':
        return 'text-cqi-danger font-medium'
      case 'pending':
      default:
        return 'text-cqi-muted/50'
    }
  }

  return (
    <div className="bg-cqi-surface-3 border border-cqi-border rounded-xl p-6 font-mono text-xs space-y-4 h-full min-h-[300px] flex flex-col justify-between">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between border-b border-cqi-border pb-3">
          <span className="text-cqi-muted uppercase tracking-wider text-[10px] font-bold">Execution Engine Log</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cqi-surface-2 text-cqi-text font-mono uppercase">
            {status}
          </span>
        </div>

        {status === 'idle' ? (
          <div className="py-12 text-center text-cqi-muted/50 space-y-2">
            <p>System Idle.</p>
            <p className="text-[10px]">Provide store details and trigger the diagnostic scan to start validation.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {currentSteps.map((step, idx) => (
              <div key={idx} className={`flex items-start gap-2.5 ${getStepClass(step.status)}`}>
                <span className="flex-shrink-0 mt-0.5">{getGlyph(step.status)}</span>
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="text-[10px] text-cqi-muted/30 border-t border-cqi-border/50 pt-3">
        SECURE CONNECTED CHANNEL // PORT 443
      </div>
    </div>
  )
}
