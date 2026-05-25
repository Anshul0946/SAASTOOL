import React from 'react'
import type { ModuleAIVisibilityOutput } from '@/lib/cqi/types'

type ModuleAIVisibilityProps = {
  data: ModuleAIVisibilityOutput
  dataMode: 'full' | 'partial' | 'simulated'
}

export default function ModuleAIVisibility({ data, dataMode }: ModuleAIVisibilityProps) {
  const {
    indexScore,
    schemaValid,
    crawlableReviews,
    missingSchemaTypes,
    dreamStateDescription,
    dreamStateDollarImpact,
  } = data

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val)
  }

  // Visual highlights based on visibility score
  const isHigh = indexScore >= 70
  const isLow = indexScore < 40
  
  const scoreColorClass = isHigh 
    ? 'text-cqi-success' 
    : isLow 
      ? 'text-cqi-danger' 
      : 'text-cqi-warning'

  const borderAlertClass = isLow 
    ? 'border-cqi-danger/30' 
    : 'border-cqi-border'

  return (
    <div className={`bg-cqi-surface border rounded-xl p-6 space-y-4 ${borderAlertClass}`}>
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-cqi-border/55 pb-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-cqi-muted uppercase">
            MODULE 4 — CONVERSATIONAL ENGINE INVISIBILITY INDEX
          </p>
          <h2 className="mt-1 text-2xl font-display font-bold text-cqi-text">AI Visibility</h2>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {dataMode === 'simulated' && (
            <span className="inline-flex items-center rounded bg-cqi-warning-dim border border-cqi-warning/20 px-2.5 py-1 text-[9px] font-medium font-mono text-cqi-warning uppercase tracking-wider">
              Simulation Mode
            </span>
          )}
          {schemaValid ? (
            <span className="inline-flex items-center rounded bg-cqi-success-dim border border-cqi-success/20 px-2.5 py-1 text-[9px] font-medium font-mono text-cqi-success uppercase tracking-wider">
              Core Schema Valid
            </span>
          ) : (
            <span className="inline-flex items-center rounded bg-cqi-danger-dim border border-cqi-danger/20 px-2.5 py-1 text-[9px] font-medium font-mono text-cqi-danger uppercase tracking-wider">
              Schema Missing
            </span>
          )}
        </div>
      </header>

      {dataMode === 'simulated' && (
        <div className="bg-cqi-warning-dim/40 border border-cqi-warning/25 rounded-lg p-3 text-xs text-cqi-muted font-mono leading-relaxed">
          <span className="text-cqi-warning font-semibold">▲ NOTICE:</span> AI visibility score is estimated due to missing direct crawling credentials. Schema and review states are simulated.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Current State */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold tracking-[0.16em] text-cqi-muted uppercase">
            CURRENT STATE
          </h3>
          <div>
            <div className="text-xs text-cqi-muted uppercase tracking-wider mb-1">Visibility Index Score</div>
            <div className={`font-mono text-4xl font-bold ${scoreColorClass}`}>
              {indexScore}/100
            </div>
            <p className="text-[10px] text-cqi-muted mt-1 leading-normal font-body">
              Composite index measuring storefront crawlability, schema semantics, and sentiment availability to conversational search LLMs.
            </p>
          </div>

          <div className="space-y-2.5 border-t border-cqi-border/30 pt-4">
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-xs text-cqi-muted">Core Schema Configuration</span>
              <span className={`font-mono text-xs font-semibold uppercase ${schemaValid ? 'text-cqi-success' : 'text-cqi-danger'}`}>
                {schemaValid ? 'Valid' : 'Incomplete'}
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-xs text-cqi-muted">Conversational Crawlability</span>
              <span className={`font-mono text-xs font-semibold uppercase ${crawlableReviews ? 'text-cqi-success' : 'text-cqi-warning'}`}>
                {crawlableReviews ? 'Crawlable' : 'Blocked / Thin'}
              </span>
            </div>

            {missingSchemaTypes.length > 0 && (
              <div className="bg-cqi-surface-2 border border-cqi-border rounded p-3 space-y-1.5 font-mono text-[11px]">
                <span className="text-cqi-muted uppercase font-bold tracking-wide">Missing Schema Tags:</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {missingSchemaTypes.map((type, idx) => (
                    <span key={idx} className="bg-cqi-surface-3 border border-cqi-border rounded px-2 py-0.5 text-cqi-warning">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Dream State */}
        <section className="space-y-4 border-t border-cqi-border/30 pt-6 md:border-t-0 md:pt-0 md:border-l md:border-cqi-border/30 md:pl-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-cqi-muted uppercase">
              DREAM STATE
            </h3>
            <p className="text-xs md:text-sm text-cqi-muted leading-relaxed font-body">
              {dreamStateDescription}
            </p>
          </div>

          <div className="bg-cqi-surface-2 border border-cqi-border rounded-lg p-4 mt-6">
            <p className="text-[10px] text-cqi-muted uppercase tracking-wider mb-1 font-mono">
              Potential Annual Upside (AI Optimization)
            </p>
            <p className="font-mono text-2xl font-bold text-cqi-success">
              {formatCurrency(dreamStateDollarImpact)}/yr
            </p>
            <p className="text-[9px] text-cqi-muted mt-1 leading-normal font-body">
              Estimated incremental revenue opportunity unlocked by enabling direct brand attribution and rich snippet recommendations in chat-based engines.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
