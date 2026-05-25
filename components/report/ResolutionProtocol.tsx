import React from 'react'
import type { NormalizedAuditResult } from '@/lib/cqi/types'
import { formatCurrency } from '@/lib/utils/formatters'

type ResolutionProtocolProps = {
  result: NormalizedAuditResult
}

type ActionPriority = {
  moduleKey: 'adSignal' | 'stockout' | 'techStack' | 'aiVisibility' | 'valuation'
  title: string
  estimatedImpact: number
  whyItMatters: string
  actions: string[]
}

export default function ResolutionProtocol({ result }: ResolutionProtocolProps) {
  const { modules } = result

  // Build the priorities list
  const priorities: ActionPriority[] = []

  // 1. Ad Signal Contamination Matrix
  if (modules.adSignal && modules.adSignal.signalDistortionPercent > 10) {
    priorities.push({
      moduleKey: 'adSignal',
      title: 'Fix Ad Signal Contamination Matrix',
      estimatedImpact: modules.adSignal.dreamStateDollarImpact || (valuationMarginUpside(result) * 0.2),
      whyItMatters: `Your current ad networks are optimizing campaigns based on a distorted revenue signal of ${modules.adSignal.signalDistortionPercent.toFixed(1)}%. This leads to overpaying platforms for unprofitable traffic.`,
      actions: [
        'Sync shopify store net checkout profit values directly into Facebook Conversions API and Google Ads server triggers.',
        'Implement net-margin value optimization rules in ad networks rather than raw order values.',
        'Audit marketing pixels to ensure shipping fees, taxes, and refunds are excluded from optimization signals.',
        'De-escalate coupon codes or promo dependency in acquisition landing pages to minimize basket value pollution.',
      ],
    })
  }

  // 2. Best-Seller Stockout Conflict Ledger
  if (modules.stockout && modules.stockout.estimatedMonthlyWaste > 0) {
    priorities.push({
      moduleKey: 'stockout',
      title: 'Resolve Best-Seller Stockout URL Conflicts',
      estimatedImpact: modules.stockout.estimatedMonthlyWaste * 12,
      whyItMatters: `You are spending ad budget driving traffic to active URLs where at least ${Math.round(modules.stockout.variantDeficitShare * 100)}% of variants are out of stock. This results in an estimated monthly ad spend waste of ${formatCurrency(modules.stockout.estimatedMonthlyWaste)}.`,
      actions: [
        'Create automated scripts to pause ad groups containing destination URLs with variant stockouts exceeding 40%.',
        'Redirect out-of-stock product detail pages to similar available, high-margin alternatives with a clear in-stock banner.',
        'Implement real-time inventory levels telemetry to feed dynamic ad feeds.',
        'Prioritize supply chain replenishment schedules for products linked to top-performing active campaigns.',
      ],
    })
  }

  // 3. Tech Stack Redundancy Paradox
  if (modules.techStack && modules.techStack.leaksExistDespiteTools) {
    priorities.push({
      moduleKey: 'techStack',
      title: 'Rectify Tech Stack Telemetry Underutilization',
      estimatedImpact: modules.techStack.dreamStateDollarImpact,
      whyItMatters: `Your business spends ${formatCurrency(modules.techStack.estimatedAnnualSaasSpend)} annually on premium marketing & attribution platforms (like Klaviyo or Triple Whale) yet significant leaks remain unresolved in signal integrity and stockout waste.`,
      actions: [
        'Reconfigure attribution dashboards (e.g. Triple Whale) to focus optimization targets on real-time contribution margin.',
        'Audit telemetry script tags to remove legacy pixel codes that slow page loading and cause double-attribution errors.',
        'Consolidate underutilized features across subscriptions (e.g., reviews, SMS, email) to optimize overhead spend.',
        'Establish direct integrations between inventory ledgers and ad platform pause-triggers.',
      ],
    })
  }

  // 4. Conversational Engine Invisibility Index
  if (modules.aiVisibility && modules.aiVisibility.indexScore < 95) {
    priorities.push({
      moduleKey: 'aiVisibility',
      title: 'Optimize Conversational Engine Legibility',
      estimatedImpact: modules.aiVisibility.dreamStateDollarImpact,
      whyItMatters: `Your Conversational Search Index score is ${modules.aiVisibility.indexScore}/100. Key JSON-LD schema definitions are missing or unverified, making your brand invisible to AI search crawlers.`,
      actions: [
        'Inject valid JSON-LD schema objects for Product details (pricing, specs, status) on all PDP nodes.',
        'Verify Organization and Logo schema definitions on your storefront main page structure.',
        'Ensure customer reviews are marked crawlable and readable directly by Search Engine bots.',
        'Submit cleaned sitemaps containing schema metadata directly to Google Search Console and Bing Webmaster.',
      ],
    })
  }

  // Sort priorities by estimated impact descending
  priorities.sort((a, b) => b.estimatedImpact - a.estimatedImpact)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-display font-extrabold text-cqi-text">Resolution Protocol</h1>
        <p className="text-sm text-cqi-muted mt-1 font-body">
          Prioritized checklist to close operational telemetry leaks and reclaim enterprise value.
        </p>
      </header>

      {priorities.length === 0 ? (
        <div className="bg-cqi-surface border border-cqi-success/20 rounded-xl p-8 text-center space-y-3">
          <h3 className="font-mono text-sm uppercase tracking-wider text-cqi-success font-bold">Protocol Inactive</h3>
          <p className="text-xs text-cqi-muted max-w-md mx-auto leading-relaxed">
            Congratulations! No capital leaks were detected across your ad signals, inventory nodes, tech stacks, or search schema. Your capitalization asset is protected.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {priorities.map((priority, index) => (
            <div
              key={priority.moduleKey}
              className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cqi-border/30 pb-4">
                <div>
                  <span className="text-[10px] font-bold font-mono tracking-widest text-cqi-accent uppercase">
                    PRIORITY {index + 1} | {priority.moduleKey.toUpperCase()}
                  </span>
                  <h2 className="text-xl font-display font-bold text-cqi-text mt-1">
                    {priority.title}
                  </h2>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-[9px] font-mono text-cqi-muted uppercase block">Estimated Impact</span>
                  <span className="font-mono text-lg font-bold text-cqi-success">
                    {formatCurrency(priority.estimatedImpact)}
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-xs leading-relaxed">
                <div>
                  <strong className="text-cqi-text font-mono uppercase tracking-wider text-[10px] block mb-1">
                    Why it matters
                  </strong>
                  <p className="text-cqi-muted font-body">
                    {priority.whyItMatters}
                  </p>
                </div>

                <div className="border-t border-cqi-border/20 pt-3">
                  <strong className="text-cqi-text font-mono uppercase tracking-wider text-[10px] block mb-2">
                    Action Plan Checklist
                  </strong>
                  <ul className="space-y-2.5">
                    {priority.actions.map((action, actionIdx) => (
                      <li key={actionIdx} className="flex items-start gap-3 text-cqi-muted">
                        <span className="flex-shrink-0 mt-0.5 h-4 w-4 rounded border border-cqi-border bg-cqi-surface-2 flex items-center justify-center font-mono text-[9px] font-semibold text-cqi-accent">
                          {actionIdx + 1}
                        </span>
                        <span className="font-body text-cqi-muted">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function valuationMarginUpside(result: NormalizedAuditResult): number {
  return result.valuation.idealValueBase * (result.valuation.riskDiscountPercent / 100)
}
