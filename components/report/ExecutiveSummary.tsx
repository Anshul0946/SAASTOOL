import React from 'react'
import CQIGauge from './CQIGauge'
import EvidenceBadge from './EvidenceBadge'
import ValuationBand from './ValuationBand'
import type { NormalizedAuditResult } from '@/lib/cqi/types'
import { formatCurrency } from '@/lib/utils/formatters'

type ExecutiveSummaryProps = {
  result: NormalizedAuditResult
}

export default function ExecutiveSummary({ result }: ExecutiveSummaryProps) {
  const { store, cqi, dataMode, evidenceConfidenceScore, valuation } = result

  return (
    <div className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cqi-border/55 pb-5">
        <div>
          <h2 className="text-xs font-mono font-bold text-cqi-accent tracking-[0.2em] uppercase">Diagnostic Report</h2>
          <h3 className="text-2xl font-display font-extrabold text-cqi-text mt-1">{store.brandName || store.domain}</h3>
          <p className="text-xs text-cqi-muted font-mono mt-0.5">{store.domain}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[10px] font-mono text-cqi-muted bg-cqi-surface-3 border border-cqi-border rounded px-2.5 py-1">
            CONFIDENCE: <strong className="text-cqi-text">{evidenceConfidenceScore.toFixed(0)}%</strong>
          </span>
          <EvidenceBadge mode={dataMode} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_2fr] items-start">
        {/* Circle Gauge Column */}
        <div className="flex justify-center border-b border-cqi-border/30 pb-6 md:border-b-0 md:pb-0 md:border-r md:border-cqi-border/30 md:pr-6 md:h-full md:items-center">
          <CQIGauge grade={cqi.grade} label={cqi.label} />
        </div>

        {/* Audit Details Column */}
        <div className="space-y-6">
          <div>
            <h4 className="text-[10px] font-semibold text-cqi-muted uppercase tracking-wider mb-2 font-mono">Verified Quantitative Metrics</h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-cqi-surface-2 border border-cqi-border rounded-lg p-3 text-center">
                <div className="text-[10px] text-cqi-muted uppercase font-mono mb-1">Products</div>
                <div className="text-lg font-mono font-bold text-cqi-text">{store.quantitativeMetrics.productCount}</div>
              </div>
              <div className="bg-cqi-surface-2 border border-cqi-border rounded-lg p-3 text-center">
                <div className="text-[10px] text-cqi-muted uppercase font-mono mb-1">Variants</div>
                <div className="text-lg font-mono font-bold text-cqi-text">{store.quantitativeMetrics.variantCount}</div>
              </div>
              <div className="bg-cqi-surface-2 border border-cqi-border rounded-lg p-3 text-center">
                <div className="text-[10px] text-cqi-muted uppercase font-mono mb-1">Active Ads</div>
                <div className="text-lg font-mono font-bold text-cqi-accent">
                  {store.quantitativeMetrics.activeMetaAds + store.quantitativeMetrics.activeGoogleAds + store.quantitativeMetrics.activeTikTokAds}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-cqi-border/30 pt-4 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h4 className="text-[10px] font-semibold text-cqi-muted uppercase tracking-wider mb-1 font-mono">Enterprise Equity Loss</h4>
                <div className="text-2xl sm:text-3xl font-mono font-extrabold text-cqi-danger">{formatCurrency(valuation.equityLoss)}</div>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] font-mono text-cqi-muted uppercase block">Risk discount</span>
                <span className="font-mono text-lg text-cqi-warning font-bold">{valuation.riskDiscountPercent.toFixed(1)}%</span>
              </div>
            </div>
            
            <ValuationBand valuation={valuation} />
          </div>

          <div className="text-xs text-cqi-muted leading-relaxed font-body">
            <p>
              This institutional diagnostic is based on public crawler probes alongside inputs provided during configuration. The capital efficiency grade represents the overall health of alignment across your ad delivery networks, inventory structures, and storefront meta configurations.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
