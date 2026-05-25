import React from 'react'
import type { ModuleTechStackOutput } from '@/lib/cqi/types'

type ModuleTechStackProps = {
  data: ModuleTechStackOutput
}

export default function ModuleTechStack({ data }: ModuleTechStackProps) {
  const {
    detectedPremiumTools,
    estimatedAnnualSaasSpend,
    toolsUnderutilized,
    leaksExistDespiteTools,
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

  const hasPremiumTools = detectedPremiumTools.length > 0

  return (
    <div className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-4">
      <header className="flex items-start justify-between gap-4 border-b border-cqi-border/55 pb-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-cqi-muted uppercase">
            MODULE 3 — TECH STACK REDUNDANCY PARADOX
          </p>
          <h2 className="mt-1 text-2xl font-display font-bold text-cqi-text">Tool Spend vs Leak Profile</h2>
        </div>
        <div>
          {leaksExistDespiteTools ? (
            <span className="inline-flex items-center rounded-md bg-cqi-danger-dim border border-cqi-danger/20 px-2 py-1 text-[10px] font-medium font-mono text-cqi-danger uppercase tracking-wider">
              Leaks Despite Premium Stack
            </span>
          ) : hasPremiumTools ? (
            <span className="inline-flex items-center rounded-md bg-cqi-success-dim border border-cqi-success/20 px-2 py-1 text-[10px] font-medium font-mono text-cqi-success uppercase tracking-wider">
              Stack Optimized
            </span>
          ) : (
            <span className="inline-flex items-center rounded-md bg-cqi-surface-2 border border-cqi-border px-2 py-1 text-[10px] font-medium font-mono text-cqi-muted uppercase tracking-wider">
              Low Tool Overhead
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
            <div className="text-xs text-cqi-muted uppercase tracking-wider mb-1">Annual SaaS Spend</div>
            <div className="font-mono text-4xl font-bold text-cqi-text">
              {formatCurrency(estimatedAnnualSaasSpend)}/yr
            </div>
            <p className="text-[10px] text-cqi-muted mt-1 leading-normal font-body">
              Estimated annual SaaS spend on identified premium analytics, marketing, and attribution platforms.
            </p>
          </div>

          <div className="space-y-2 border-t border-cqi-border/30 pt-4">
            <h4 className="text-[10px] font-bold text-cqi-muted uppercase tracking-wider font-mono">
              Detected Premium Platforms
            </h4>
            {hasPremiumTools ? (
              <ul className="grid grid-cols-2 gap-2 text-xs font-mono text-cqi-text">
                {detectedPremiumTools.map((tool, idx) => (
                  <li key={idx} className="flex items-center gap-1.5 bg-cqi-surface-2 border border-cqi-border rounded px-2 py-1">
                    <span className="text-cqi-accent">•</span>
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-cqi-muted italic font-body">
                No premium tools from the cost table were identified on this domain.
              </p>
            )}
          </div>

          {leaksExistDespiteTools && (
            <div className="bg-cqi-danger-dim border border-cqi-danger/25 rounded-lg p-3 space-y-1.5 font-mono">
              <h4 className="text-[10px] font-bold text-cqi-danger uppercase tracking-wider">
                Attribution & Efficiency Leaks Present
              </h4>
              <p className="text-xs text-cqi-muted leading-relaxed">
                Despite paying premium pricing for telemetry, structural pixel distortion (Module 1) or ad-stockout waste (Module 2) remains active.
              </p>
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

          <div className="bg-cqi-surface-2 border border-cqi-border rounded-lg p-4 mt-6 space-y-3">
            <div>
              <p className="text-[10px] text-cqi-muted uppercase tracking-wider mb-1 font-mono">
                Potential Annual Upside (SaaS Reclaim)
              </p>
              <p className={`font-mono text-2xl font-bold ${leaksExistDespiteTools ? 'text-cqi-success' : 'text-cqi-muted'}`}>
                {formatCurrency(dreamStateDollarImpact)}/yr
              </p>
              <p className="text-[9px] text-cqi-muted mt-1 leading-normal font-body">
                Calculated return on alignment by stopping ad stockouts and maximizing integration efficiency.
              </p>
            </div>

            {toolsUnderutilized.length > 0 && (
              <div className="border-t border-cqi-border/30 pt-2.5">
                <span className="text-[9px] font-bold text-cqi-warning uppercase tracking-wider font-mono block mb-1">
                  Underutilized Telemetry
                </span>
                <p className="text-[10px] text-cqi-muted font-mono truncate">
                  {toolsUnderutilized.join(', ')}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
