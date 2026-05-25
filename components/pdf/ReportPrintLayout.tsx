import React from 'react'
import type { NormalizedAuditResult } from '@/lib/cqi/types'
import { formatCurrency, formatCurrencyCompact } from '@/lib/utils/formatters'

type ReportPrintLayoutProps = {
  result: NormalizedAuditResult
}

export default function ReportPrintLayout({ result }: ReportPrintLayoutProps) {
  const { store, cqi, valuation, modules, runId, createdAt } = result

  return (
    <div className="bg-white text-black p-8 font-sans max-w-4xl mx-auto space-y-8 select-none print:p-0">
      {/* Page 1: COVER */}
      <section className="h-[297mm] flex flex-col justify-between border-b border-gray-300 pb-12">
        <div className="space-y-4">
          <div className="border-b-2 border-black pb-4">
            <h1 className="text-3xl font-extrabold uppercase tracking-wider font-mono">
              CQI // Customer Quality Index
            </h1>
            <p className="text-sm font-mono text-gray-600 mt-1">
              Institutional Growth & Telemetry Diagnostic Report
            </p>
          </div>

          <div className="py-20 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500 font-mono">Target Domain</p>
              <h2 className="text-4xl font-bold font-display">{store.domain}</h2>
              {store.brandName && (
                <p className="text-lg text-gray-600 mt-1 font-mono">Brand Identifier: {store.brandName}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-8 pt-10 border-t border-gray-200">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 font-mono">CQI Score</p>
                <p className="text-4xl font-bold font-mono">{cqi.grade}/100</p>
                <p className="text-sm text-gray-600 mt-1">Rating: {cqi.label}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 font-mono">Capital Risk Exposure</p>
                <p className="text-4xl font-bold font-mono text-red-600">{formatCurrency(valuation.equityLoss)}</p>
                <p className="text-sm text-gray-600 mt-1">At-Risk Discount: {valuation.riskDiscountPercent.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-xs font-mono text-gray-500 space-y-1">
          <p>Secure Diagnostic Run: {runId}</p>
          <p>Date Generated: {new Date(createdAt).toLocaleDateString()}</p>
          <p className="border-t border-gray-200 pt-2 text-[10px]">
            CONFIDENTIAL // FOR EXECUTIVE EVALUATION ONLY
          </p>
        </div>
      </section>

      {/* Page 2: EXECUTIVE SUMMARY & STATS */}
      <section className="space-y-6 pt-12 border-b border-gray-300 pb-12">
        <h2 className="text-xl font-bold uppercase tracking-wider font-mono border-b-2 border-black pb-2">
          1. Executive Summary
        </h2>
        
        <div className="grid grid-cols-2 gap-6 text-sm">
          <div className="space-y-2">
            <p><strong>Primary Domain:</strong> {store.domain}</p>
            <p><strong>Vertical Sector:</strong> {store.sliders.vertical}</p>
            <p><strong>Active Ad Creatives Scraped:</strong> {
              store.quantitativeMetrics.activeMetaAds +
              store.quantitativeMetrics.activeGoogleAds +
              store.quantitativeMetrics.activeTikTokAds
            } ads</p>
          </div>
          <div className="space-y-2">
            <p><strong>Annual Revenue Estimate:</strong> {formatCurrencyCompact(valuation.annualRevenue)}</p>
            <p><strong>Pre-Discount Valuation (Base):</strong> {formatCurrencyCompact(valuation.idealValueBase)}</p>
            <p><strong>Equity Markdown:</strong> {formatCurrencyCompact(valuation.equityLoss)}</p>
          </div>
        </div>

        <div className="text-xs text-gray-600 leading-relaxed border-t border-gray-200 pt-4">
          <p>
            This telemetry audit represents a structural diagnostic of client-side pixels, schema markup validation, inventory availability checks, and ad delivery settings. A total of {store.quantitativeMetrics.productCount} products were analyzed.
          </p>
        </div>
      </section>

      {/* Page 3: MODULE SUMMARIES */}
      <section className="space-y-6 pt-12 border-b border-gray-300 pb-12">
        <h2 className="text-xl font-bold uppercase tracking-wider font-mono border-b-2 border-black pb-2">
          2. Diagnostic Telemetry Modules
        </h2>

        <div className="space-y-6">
          {/* Module 1 */}
          {modules.adSignal && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase font-mono">Module 1 — Ad Signal Contamination Matrix</h3>
              <ul className="list-disc pl-5 text-xs text-gray-700 space-y-1">
                <li><strong>Ad Signal Distortion:</strong> {modules.adSignal.signalDistortionPercent.toFixed(1)}%</li>
                <li><strong>Promo Code Dependency Impact:</strong> {modules.adSignal.couponDependencyImpact.toFixed(1)}%</li>
                <li><strong>Real Unit Profit Margin (Estimated):</strong> {formatCurrency(modules.adSignal.realUnitProfit)} vs. Pixel Payload AOV {formatCurrency(modules.adSignal.passedPixelValue)}</li>
              </ul>
            </div>
          )}

          {/* Module 2 */}
          {modules.stockout && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase font-mono">Module 2 — Best-Seller Stockout Conflict Ledger</h3>
              <ul className="list-disc pl-5 text-xs text-gray-700 space-y-1">
                <li><strong>Out-of-Stock Deficit Share:</strong> {Math.round(modules.stockout.variantDeficitShare * 100)}%</li>
                <li><strong>Wasted Monthly Ad Budget:</strong> {formatCurrency(modules.stockout.estimatedMonthlyWaste)}/month</li>
                <li><strong>Inventory Conflicts Identified:</strong> {modules.stockout.conflictUrls.length} active landing URLs have severe stockouts (&gt;40%).</li>
              </ul>
            </div>
          )}

          {/* Module 3 */}
          {modules.techStack && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase font-mono">Module 3 — Tech Stack Redundancy Paradox</h3>
              <ul className="list-disc pl-5 text-xs text-gray-700 space-y-1">
                <li><strong>Saas Stack Cost Overhead:</strong> {formatCurrency(modules.techStack.estimatedAnnualSaasSpend)}/year</li>
                <li><strong>Tools Paradox Flagged:</strong> {modules.techStack.leaksExistDespiteTools ? 'YES (Tools underutilized due to active leaks)' : 'NO (Telemetry stack functioning correctly)'}</li>
                <li><strong>Overlapping or Gapped Telemetry Apps:</strong> {modules.techStack.detectedPremiumTools.join(', ') || 'None detected'}</li>
              </ul>
            </div>
          )}

          {/* Module 4 */}
          {modules.aiVisibility && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase font-mono">Module 4 — Conversational Engine Invisibility Index</h3>
              <ul className="list-disc pl-5 text-xs text-gray-700 space-y-1">
                <li><strong>AI Visibility Index Score:</strong> {modules.aiVisibility.indexScore}/100</li>
                <li><strong>Core Schema Validity Status:</strong> {modules.aiVisibility.schemaValid ? 'VALID' : 'INVALID (Missing Product or Organization definitions)'}</li>
                <li><strong>Crawlable Reviews Found:</strong> {modules.aiVisibility.crawlableReviews ? 'YES' : 'NO'}</li>
              </ul>
            </div>
          )}

          {/* Module 5 */}
          {modules.valuation && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase font-mono">Module 5 — Terminal Enterprise Valuation Markdown</h3>
              <ul className="list-disc pl-5 text-xs text-gray-700 space-y-1">
                <li><strong>Calculated Enterprise Risk Discount:</strong> {modules.valuation.riskDiscountPercent.toFixed(1)}% markdown</li>
                <li><strong>Pre-Markdown Base Value (Base Multiple):</strong> {formatCurrency(modules.valuation.idealValueBase)}</li>
                <li><strong>Estimated Capital Asset Write-Down (Equity Loss):</strong> {formatCurrency(modules.valuation.equityLoss)}</li>
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Page 4: RESOLUTION OUTLINE */}
      <section className="space-y-6 pt-12">
        <h2 className="text-xl font-bold uppercase tracking-wider font-mono border-b-2 border-black pb-2">
          3. Resolution Action Steps
        </h2>
        <p className="text-xs text-gray-600">
          The following list highlights the top prioritized action steps recommended to recover the markdown equity value.
        </p>

        <div className="space-y-4 text-xs">
          <p><strong>1. Align Pixel Event Optimizations (Estimated Recoverable: {formatCurrency(modules.adSignal?.dreamStateDollarImpact || 0)})</strong></p>
          <p className="text-gray-700 pl-4">Reconfigure ad delivery conversions to track contribution margins instead of raw basket sizes to clear the ad signal contamination gap.</p>

          <p><strong>2. Eliminate Best-Seller Ad Traffic Wastes (Estimated Recoverable: {formatCurrency((modules.stockout?.estimatedMonthlyWaste || 0) * 12)})</strong></p>
          <p className="text-gray-700 pl-4">Implement stockout redirects or automatically pause ad groups targeting landing pages with high variant out-of-stock ratios.</p>

          <p><strong>3. Clean AI Schema & Search Legibility (Estimated Recoverable: {formatCurrency(modules.aiVisibility?.dreamStateDollarImpact || 0)})</strong></p>
          <p className="text-gray-700 pl-4">Add rich JSON-LD markup on product detail page modules and organization directories to index reviews and specs correctly on AI models.</p>
        </div>
      </section>
    </div>
  )
}
