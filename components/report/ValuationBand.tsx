import React from 'react'
import type { ValuationResult } from '@/lib/cqi/types'
import { formatCurrencyCompact } from '@/lib/utils/formatters'

type ValuationBandProps = {
  valuation: ValuationResult
}

export default function ValuationBand({ valuation }: ValuationBandProps) {
  const { idealValueBear, idealValueBase, idealValueBull } = valuation

  return (
    <div className="bg-cqi-surface-2 border border-cqi-border rounded-xl p-5 space-y-4">
      <h4 className="text-[10px] font-bold text-cqi-muted uppercase tracking-wider font-mono">
        Ideal Valuation Bands (Pre-Discount)
      </h4>
      <div className="grid grid-cols-3 gap-4 text-center sm:text-left">
        <div className="space-y-1">
          <div className="text-[10px] font-bold text-cqi-muted uppercase tracking-[0.16em] font-mono flex items-center gap-1.5 justify-center sm:justify-start">
            <span className="h-1.5 w-1.5 rounded-full bg-cqi-muted"></span>
            Bear Case
          </div>
          <div className="font-mono text-lg sm:text-xl font-bold text-cqi-text">
            {formatCurrencyCompact(idealValueBear)}
          </div>
          <p className="text-[9px] text-cqi-muted hidden sm:block font-body">Lower industry multiple</p>
        </div>

        <div className="space-y-1 border-l border-cqi-border/50 pl-4">
          <div className="text-[10px] font-bold text-cqi-accent uppercase tracking-[0.16em] font-mono flex items-center gap-1.5 justify-center sm:justify-start">
            <span className="h-1.5 w-1.5 rounded-full bg-cqi-accent animate-pulse"></span>
            Base Case
          </div>
          <div className="font-mono text-lg sm:text-xl font-bold text-cqi-accent">
            {formatCurrencyCompact(idealValueBase)}
          </div>
          <p className="text-[9px] text-cqi-muted hidden sm:block font-body">Mid market average</p>
        </div>

        <div className="space-y-1 border-l border-cqi-border/50 pl-4">
          <div className="text-[10px] font-bold text-cqi-success uppercase tracking-[0.16em] font-mono flex items-center gap-1.5 justify-center sm:justify-start">
            <span className="h-1.5 w-1.5 rounded-full bg-cqi-success"></span>
            Bull Case
          </div>
          <div className="font-mono text-lg sm:text-xl font-bold text-cqi-success">
            {formatCurrencyCompact(idealValueBull)}
          </div>
          <p className="text-[9px] text-cqi-muted hidden sm:block font-body">Premium market multiple</p>
        </div>
      </div>
    </div>
  )
}
