import React from 'react'
import type { ModuleAdSignalOutput } from '@/lib/cqi/types'

type ModuleAdSignalProps = {
  data: ModuleAdSignalOutput
}

export default function ModuleAdSignal({ data }: ModuleAdSignalProps) {
  const {
    passedPixelValue,
    realUnitProfit,
    signalDistortionPercent,
    couponDependencyImpact,
    topContaminationSources,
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

  return (
    <div className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-4">
      <header className="flex items-start justify-between gap-4 border-b border-cqi-border/55 pb-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-cqi-muted uppercase">
            MODULE 1 — AD SIGNAL CONTAMINATION MATRIX
          </p>
          <h2 className="mt-1 text-2xl font-display font-bold text-cqi-text">Ad Signal Integrity</h2>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Current State */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold tracking-[0.16em] text-cqi-muted uppercase">
            CURRENT STATE
          </h3>
          <div>
            <div className="text-xs text-cqi-muted uppercase tracking-wider mb-1">Signal Distortion</div>
            <div className="font-mono text-4xl font-bold text-cqi-text">
              {signalDistortionPercent.toFixed(0)}%
            </div>
          </div>

          <div className="space-y-2 border-t border-cqi-border/30 pt-4">
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-xs text-cqi-muted">Passed Pixel Value</span>
              <span className="font-mono text-sm text-cqi-text font-semibold">{formatCurrency(passedPixelValue)}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-xs text-cqi-muted">Real Unit Profit</span>
              <span className="font-mono text-sm text-cqi-text font-semibold">{formatCurrency(realUnitProfit)}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-xs text-cqi-muted">Signal Distortion</span>
              <span className="font-mono text-sm text-cqi-text font-semibold">{signalDistortionPercent.toFixed(0)}%</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-cqi-border/30 last:border-b-0">
              <span className="text-xs text-cqi-muted">Coupon Dependency Impact</span>
              <span className="font-mono text-sm text-cqi-text font-semibold">{couponDependencyImpact.toFixed(0)}%</span>
            </div>
          </div>

          {topContaminationSources.length > 0 && (
            <div className="bg-cqi-danger-dim border border-cqi-danger/25 rounded-lg p-3 space-y-2">
              <h4 className="text-[10px] font-bold text-cqi-danger uppercase tracking-wider">Contamination Alert Vectors</h4>
              <ul className="space-y-1 text-xs text-cqi-muted list-disc list-inside">
                {topContaminationSources.map((src, idx) => (
                  <li key={idx} className="leading-relaxed">{src}</li>
                ))}
              </ul>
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
              Estimated Upside
            </p>
            <p className="font-mono text-2xl font-bold text-cqi-success">
              {formatCurrency(dreamStateDollarImpact)}
            </p>
            <p className="text-[9px] text-cqi-muted mt-1 leading-normal">
              *Upside valuation mapping is configured in the Terminal Valuation component (Part 6).
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
