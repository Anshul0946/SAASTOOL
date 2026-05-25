import React from 'react'
import type { CQIScore, ValuationResult, CompetitorBenchmark } from '@/lib/cqi/types'
import { formatCurrencyCompact } from '@/lib/utils/formatters'
import EvidenceBadge from '../report/EvidenceBadge'

type CompetitiveBenchmarkProps = {
  primaryDomain: string
  primaryCQI: CQIScore
  primaryValuation: ValuationResult
  primaryAiVisibilityIndex: number | null
  primaryActiveAdsTotal: number | null
  competitor: CompetitorBenchmark | null
}

export default function CompetitiveBenchmark({
  primaryDomain,
  primaryCQI,
  primaryValuation,
  primaryAiVisibilityIndex,
  primaryActiveAdsTotal,
  competitor,
}: CompetitiveBenchmarkProps) {
  if (!competitor) return null

  const isPrimaryBetterCQI = primaryCQI.grade > competitor.cqiGrade
  const isCompetitorBetterCQI = competitor.cqiGrade > primaryCQI.grade

  return (
    <div className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-cqi-border/55 pb-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-cqi-accent uppercase font-mono">
            COMPETITIVE SHADOW BENCHMARK
          </p>
          <h2 className="mt-1 text-2xl font-display font-bold text-cqi-text">
            You vs {competitor.domain}
          </h2>
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-cqi-border/30 text-xs font-mono uppercase text-cqi-muted">
              <th className="py-3 px-4">Metric Dimension</th>
              <th className="py-3 px-4 text-center sm:text-left">You ({primaryDomain})</th>
              <th className="py-3 px-4 text-center sm:text-left">Competitor ({competitor.domain})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cqi-border/30">
            {/* CQI Grade */}
            <tr className="hover:bg-cqi-surface-2/20 transition-colors">
              <td className="py-4 px-4 font-medium text-cqi-text">CQI Grade</td>
              <td className="py-4 px-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className={`font-mono text-lg font-bold ${isPrimaryBetterCQI ? 'text-cqi-success' : 'text-cqi-text'}`}>
                    {primaryCQI.grade}/100
                  </span>
                  <span className="text-xs text-cqi-muted">({primaryCQI.label})</span>
                  {isPrimaryBetterCQI && (
                    <span className="text-[9px] font-mono text-cqi-success uppercase bg-cqi-success/10 border border-cqi-success/20 px-1.5 py-0.5 rounded ml-1 self-start sm:self-auto">
                      Ahead
                    </span>
                  )}
                </div>
              </td>
              <td className="py-4 px-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className={`font-mono text-lg font-bold ${isCompetitorBetterCQI ? 'text-cqi-success' : 'text-cqi-text'}`}>
                    {competitor.cqiGrade}/100
                  </span>
                  <span className="text-xs text-cqi-muted">({competitor.cqiLabel})</span>
                  {isCompetitorBetterCQI && (
                    <span className="text-[9px] font-mono text-cqi-success uppercase bg-cqi-success/10 border border-cqi-success/20 px-1.5 py-0.5 rounded ml-1 self-start sm:self-auto">
                      Ahead
                    </span>
                  )}
                </div>
              </td>
            </tr>

            {/* Evidence & Confidence */}
            <tr className="hover:bg-cqi-surface-2/20 transition-colors">
              <td className="py-4 px-4 font-medium text-cqi-text">Data Confidence</td>
              <td className="py-4 px-4 space-y-1">
                <div className="font-mono text-xs font-semibold text-cqi-text">
                  40% confidence
                </div>
                <EvidenceBadge mode="partial" />
              </td>
              <td className="py-4 px-4 space-y-1">
                <div className="font-mono text-xs font-semibold text-cqi-text">
                  {competitor.evidenceConfidenceScore}% confidence
                </div>
                <EvidenceBadge mode={competitor.dataMode} />
              </td>
            </tr>

            {/* Active Ads */}
            <tr className="hover:bg-cqi-surface-2/20 transition-colors">
              <td className="py-4 px-4 font-medium text-cqi-text">Active Ad Count</td>
              <td className="py-4 px-4 font-mono text-sm text-cqi-text">
                {primaryActiveAdsTotal !== null ? `${primaryActiveAdsTotal} ads` : '—'}
              </td>
              <td className="py-4 px-4 font-mono text-sm text-cqi-text">
                {competitor.activeAdsTotal !== null ? `${competitor.activeAdsTotal} ads` : '—'}
              </td>
            </tr>

            {/* AI Visibility */}
            <tr className="hover:bg-cqi-surface-2/20 transition-colors">
              <td className="py-4 px-4 font-medium text-cqi-text">AI Visibility Index</td>
              <td className="py-4 px-4 font-mono text-sm text-cqi-text">
                {primaryAiVisibilityIndex !== null ? `${primaryAiVisibilityIndex}/100` : '—'}
              </td>
              <td className="py-4 px-4 font-mono text-sm text-cqi-text">
                {competitor.aiVisibilityIndex !== null ? `${competitor.aiVisibilityIndex}/100` : '—'}
              </td>
            </tr>

            {/* Valuation Estimate */}
            <tr className="hover:bg-cqi-surface-2/20 transition-colors">
              <td className="py-4 px-4 font-medium text-cqi-text">Base Valuation Estimate</td>
              <td className="py-4 px-4 font-mono text-sm text-cqi-accent font-semibold">
                {formatCurrencyCompact(primaryValuation.idealValueBase)}
              </td>
              <td className="py-4 px-4 font-mono text-sm text-cqi-accent font-semibold">
                {competitor.baseValuationEstimate !== null ? formatCurrencyCompact(competitor.baseValuationEstimate) : '—'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
