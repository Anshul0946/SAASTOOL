import React from 'react'
import type { ModuleStockoutOutput } from '@/lib/cqi/types'

type ModuleStockoutProps = {
  data: ModuleStockoutOutput
}

export default function ModuleStockout({ data }: ModuleStockoutProps) {
  const {
    conflictUrls,
    variantDeficitShare,
    estimatedMonthlyWaste,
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

  const truncateUrl = (url: string) => {
    if (!url) return ''
    try {
      const parsed = new URL(url.startsWith('http') ? url : `https://${url}`)
      const displayStr = parsed.hostname + parsed.pathname
      return displayStr.length > 35 ? displayStr.slice(0, 32) + '...' : displayStr
    } catch {
      return url.length > 35 ? url.slice(0, 32) + '...' : url
    }
  }

  const isCritical = estimatedMonthlyWaste > 0

  return (
    <div className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-4">
      <header className="flex items-start justify-between gap-4 border-b border-cqi-border/55 pb-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-cqi-muted uppercase">
            MODULE 2 — BEST-SELLER STOCKOUT CONFLICT LEDGER
          </p>
          <h2 className="mt-1 text-2xl font-display font-bold text-cqi-text">Inventory Conflict Risk</h2>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Current State */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold tracking-[0.16em] text-cqi-muted uppercase">
            CURRENT STATE
          </h3>
          <div>
            <div className="text-xs text-cqi-muted uppercase tracking-wider mb-1">Monthly Wasted Ad Spend</div>
            <div className={`font-mono text-4xl font-bold ${isCritical ? 'text-cqi-danger' : 'text-cqi-success'}`}>
              {formatCurrency(estimatedMonthlyWaste)}/mo
            </div>
          </div>

          <div className="space-y-2 border-t border-cqi-border/30 pt-4">
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-xs text-cqi-muted">Overall Variant Deficit</span>
              <span className="font-mono text-sm text-cqi-text font-semibold">
                {Math.round(variantDeficitShare * 100)}% of variants OOS
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-xs text-cqi-muted">Conflict URLs Identified</span>
              <span className="font-mono text-sm text-cqi-text font-semibold">{conflictUrls.length} links</span>
            </div>
          </div>

          {isCritical ? (
            <div className="space-y-2.5">
              <h4 className="text-[10px] font-bold text-cqi-danger uppercase tracking-wider font-mono">
                Active Ad-Inventory Conflicts
              </h4>
              <div className="space-y-2">
                {conflictUrls.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="bg-cqi-surface-2 border border-cqi-border rounded p-2.5 text-xs flex justify-between items-center font-mono">
                    <div className="space-y-0.5 max-w-[70%]">
                      <div className="text-cqi-text truncate" title={item.url}>{truncateUrl(item.url)}</div>
                      <div className="text-[9px] text-cqi-muted uppercase">{item.adNetwork} Network</div>
                    </div>
                    <div className="text-right text-cqi-danger font-semibold">
                      {Math.round(item.stockoutRatio * 100)}% OOS
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-cqi-success-dim border border-cqi-success/20 rounded-lg p-3.5 text-center text-xs text-cqi-success font-mono font-medium">
              ✓ No major stockout conflicts detected in current mapping.
            </div>
          )}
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
              Spend Reclaimed (Dream Impact)
            </p>
            <p className="font-mono text-2xl font-bold text-cqi-success">
              {formatCurrency(dreamStateDollarImpact)}/mo
            </p>
            <p className="text-[9px] text-cqi-muted mt-1 leading-normal">
              If you reroute traffic away from stockouts, this is the monthly spend unlocked from dead pages.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
