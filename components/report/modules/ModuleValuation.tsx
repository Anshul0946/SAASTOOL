import React from 'react'
import type { ModuleValuationOutput } from '@/lib/cqi/types'
import { formatCurrency, formatCurrencyCompact } from '@/lib/utils/formatters'

type ModuleValuationProps = {
  data: ModuleValuationOutput
}

export default function ModuleValuation({ data }: ModuleValuationProps) {
  const {
    annualRevenue,
    idealValueBase,
    riskDiscountPercent,
    equityLoss,
    dreamStateDescription,
    dreamStateDollarImpact,
  } = data

  const isHighRisk = riskDiscountPercent > 40
  const riskColorClass = isHighRisk ? 'text-cqi-danger' : 'text-cqi-warning'

  return (
    <div className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-4">
      <header className="flex items-start justify-between gap-4 border-b border-cqi-border/55 pb-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-cqi-muted uppercase">
            MODULE 5 — TERMINAL ENTERPRISE VALUATION MARKDOWN
          </p>
          <h2 className="mt-1 text-2xl font-display font-bold text-cqi-text">Valuation & Equity Loss</h2>
        </div>
        <div>
          {isHighRisk ? (
            <span className="inline-flex items-center rounded-md bg-cqi-danger-dim border border-cqi-danger/20 px-2 py-1 text-[10px] font-medium font-mono text-cqi-danger uppercase tracking-wider">
              Significant Risk
            </span>
          ) : (
            <span className="inline-flex items-center rounded-md bg-cqi-success-dim border border-cqi-success/20 px-2 py-1 text-[10px] font-medium font-mono text-cqi-success uppercase tracking-wider">
              Protected Value
            </span>
          )}
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Current State */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold tracking-[0.16em] text-cqi-muted uppercase">
            CURRENT STATE
          </h3>
          <div>
            <div className="text-xs text-cqi-muted uppercase tracking-wider mb-1">Equity Value Loss</div>
            <div className="font-mono text-4xl font-bold text-cqi-danger">
              {formatCurrency(equityLoss)}
            </div>
            <p className="text-[10px] text-cqi-muted mt-1 leading-normal font-body">
              Estimated enterprise value currently deducted or lost due to operational leaks, stockout conflicts, and data signal errors.
            </p>
          </div>

          <div className="space-y-2 border-t border-cqi-border/30 pt-4 font-mono text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-cqi-muted">Annual Revenue Estimate</span>
              <span className="text-cqi-text font-semibold">{formatCurrencyCompact(annualRevenue)}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-cqi-muted">Ideal Enterprise Value (Base)</span>
              <span className="text-cqi-text font-semibold">{formatCurrencyCompact(idealValueBase)}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-cqi-muted">Calculated Risk Discount</span>
              <span className={`font-semibold ${riskColorClass}`}>{riskDiscountPercent.toFixed(1)}% discount</span>
            </div>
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
              Enterprise Value Reclaimed
            </p>
            <p className="font-mono text-2xl font-bold text-cqi-success">
              {formatCurrency(dreamStateDollarImpact)}
            </p>
            <p className="text-[9px] text-cqi-muted mt-1 leading-normal font-body">
              Enterprise equity value unlocked by successfully closing ad tracking gaps, resolving Shopify stockouts, and matching category efficiency standards.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
