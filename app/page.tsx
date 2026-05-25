'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import IntakeForm from '@/components/intake/IntakeForm'
import ExecutionLog, { LogStep } from '@/components/execution/ExecutionLog'
import CQIGauge from '@/components/report/CQIGauge'
import EvidenceBadge from '@/components/report/EvidenceBadge'
import type { NormalizedAuditResult } from '@/lib/cqi/types'

export default function Home() {
  const [logStatus, setLogStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle')
  const [logSteps, setLogSteps] = useState<LogStep[]>([
    { label: 'Validating store domain', status: 'pending' },
    { label: 'Crawling Shopify storefront & catalog', status: 'pending' },
    { label: 'Executing NIM LLM data normalization', status: 'pending' },
    { label: 'Running CQI scoring engines', status: 'pending' },
  ])
  const [result, setResult] = useState<NormalizedAuditResult | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  const handleIntakeSubmit = async (payload: {
    domain: string
    spend: number
    spendExact?: number
    aov: number
    returnRate: number
    promoFrequency: number
    vertical: string
    competitorDomain?: string
  }) => {
    setResult(null)
    setErrorMessage('')
    setLogStatus('running')

    // Helper to update specific step state
    const updateSteps = (idx: number, status: LogStep['status']) => {
      setLogSteps((prev) =>
        prev.map((step, i) => (i === idx ? { ...step, status } : step))
      )
    }

    // Initialize steps
    setLogSteps([
      { label: 'Validating store domain', status: 'pending' },
      { label: 'Crawling Shopify storefront & catalog', status: 'pending' },
      { label: 'Executing NIM LLM data normalization', status: 'pending' },
      { label: 'Running CQI scoring engines', status: 'pending' },
    ])

    // Step 1: Validating
    updateSteps(0, 'active')

    // Set up step transition timers
    const timers: NodeJS.Timeout[] = []
    
    timers.push(
      setTimeout(() => {
        updateSteps(0, 'done')
        updateSteps(1, 'active')
      }, 800)
    )

    timers.push(
      setTimeout(() => {
        updateSteps(1, 'done')
        updateSteps(2, 'active')
      }, 2000)
    )

    timers.push(
      setTimeout(() => {
        updateSteps(2, 'done')
        updateSteps(3, 'active')
      }, 3500)
    )

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      // Clear pending animations
      timers.forEach(clearTimeout)

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || 'Server error occurred during diagnostic.')
      }

      const data = (await response.json()) as NormalizedAuditResult

      // Mark all steps as complete
      setLogSteps([
        { label: 'Validating store domain', status: 'done' },
        { label: 'Crawling Shopify storefront & catalog', status: 'done' },
        { label: 'Executing NIM LLM data normalization', status: 'done' },
        { label: 'Running CQI scoring engines', status: 'done' },
      ])
      setLogStatus('success')
      setResult(data)
    } catch (err: unknown) {
      timers.forEach(clearTimeout)
      const errorObj = err as Error
      console.error('[Diagnostic Error]', errorObj)

      // Mark first pending or active step as failed
      setLogSteps((prev) => {
        let marked = false
        return prev.map((step) => {
          if (!marked && (step.status === 'active' || step.status === 'pending')) {
            marked = true
            return { ...step, status: 'failed' }
          }
          return step
        })
      })

      setLogStatus('error')
      setErrorMessage(errorObj.message || 'Connection failed.')
    }
  }

  return (
    <div className="space-y-12">
      {/* Header Info */}
      <header className="border-b border-cqi-border pb-6 space-y-2">
        <h1 className="text-sm font-mono tracking-[0.25em] text-cqi-accent uppercase font-bold">
          CUSTOMER QUALITY INDEX
        </h1>
        <p className="text-xs text-cqi-muted">
          Institutional-Grade Capital Vulnerability & Auditing Engine for D2C Brands
        </p>
      </header>

      {/* Main Grid */}
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] items-start">
        {/* Left Side: Hero and Form */}
        <section className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-display font-extrabold text-cqi-text leading-[1.1] tracking-tight">
              Audit the Leaks in Your Capital Growth Engine
            </h2>
            <p className="text-cqi-muted text-sm max-w-xl leading-relaxed">
              CQI runs a non-invasive scan across public storefront nodes, schema configurations, and ad index libraries to map customer quality, index system integrity, and dollar-valued leakage bands.
            </p>
          </div>

          <IntakeForm onSubmit={handleIntakeSubmit} loading={logStatus === 'running'} />
        </section>

        {/* Right Side: Log and Summary */}
        <aside className="space-y-6">
          <ExecutionLog status={logStatus} steps={logSteps} />

          {/* Quick Summary Results Panel */}
          {logStatus === 'success' && result && (
            <div className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold tracking-[0.16em] text-cqi-muted uppercase">Diagnostic Output</h3>
                  <p className="font-mono text-xs text-cqi-accent mt-0.5">{result.store.domain}</p>
                </div>
                <EvidenceBadge mode={result.dataMode} />
              </div>

              <div className="border-t border-b border-cqi-border/50 py-6 flex justify-center bg-cqi-surface-2/30 rounded-lg">
                <CQIGauge grade={result.cqi.grade} label={result.cqi.label} />
              </div>

              <div className="space-y-2 text-xs text-cqi-muted leading-relaxed">
                <p>
                  <strong>Scanned:</strong> {result.store.quantitativeMetrics.productCount} products with{' '}
                  {result.store.quantitativeMetrics.variantCount} variants identified.
                </p>
                <p>
                  A simple CQI grade of <span className="text-cqi-text font-semibold">{result.cqi.grade}/100</span> was computed based on return rates, promo frequency adjustments, and storefront metadata.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href={`/report/${encodeURIComponent(result.store.domain)}`}
                  className="w-full inline-flex items-center justify-center rounded-md bg-cqi-accent text-cqi-text-inverse text-xs font-semibold px-4 py-2.5 hover:bg-[color:var(--color-accent-hover)] transition-colors text-center"
                >
                  View Full Diagnostic Report
                </Link>
              </div>
            </div>
          )}

          {logStatus === 'error' && errorMessage && (
            <div className="bg-cqi-surface border border-cqi-danger/20 rounded-xl p-5 space-y-2">
              <h4 className="text-xs uppercase font-mono tracking-widest text-cqi-danger font-bold">Pipeline Aborted</h4>
              <p className="text-xs text-cqi-muted leading-normal">{errorMessage}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
