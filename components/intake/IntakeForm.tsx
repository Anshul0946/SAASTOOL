'use client'

import React, { useState } from 'react'
import SliderField from './SliderField'
import { normalizeDomain, isValidDomain } from '@/lib/utils/validation'

type IntakeFormProps = {
  onSubmit: (payload: {
    domain: string
    spend: number
    spendExact?: number
    aov: number
    returnRate: number
    promoFrequency: number
    vertical: string
    competitorDomain?: string
  }) => void
  loading?: boolean
}

export default function IntakeForm({ onSubmit, loading }: IntakeFormProps) {
  const [domainInput, setDomainInput] = useState('')
  const [competitorInput, setCompetitorInput] = useState('')
  const [spend, setSpend] = useState(50000)
  const [useExactSpend, setUseExactSpend] = useState(false)
  const [spendExactInput, setSpendExactInput] = useState('')
  const [aov, setAov] = useState(80)
  const [returnRate, setReturnRate] = useState(0.15) // 15%
  const [promoFrequency, setPromoFrequency] = useState(0.5) // Sometimes
  const [vertical, setVertical] = useState('Apparel')
  const [error, setError] = useState('')

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const cleanDomain = normalizeDomain(domainInput)
    if (!cleanDomain || !isValidDomain(cleanDomain)) {
      setError('Please enter a valid store domain (e.g. brand.com).')
      return
    }

    const payload: {
      domain: string
      spend: number
      spendExact?: number
      aov: number
      returnRate: number
      promoFrequency: number
      vertical: string
      competitorDomain?: string
    } = {
      domain: cleanDomain,
      spend,
      aov,
      returnRate,
      promoFrequency,
      vertical,
    }

    const cleanCompetitor = competitorInput.trim()
    if (cleanCompetitor) {
      const normalizedCompetitor = normalizeDomain(cleanCompetitor)
      if (!normalizedCompetitor || !isValidDomain(normalizedCompetitor)) {
        setError('Please enter a valid competitor domain (e.g. competitor.com).')
        return
      }
      payload.competitorDomain = normalizedCompetitor
    }

    if (useExactSpend) {
      const exactVal = parseFloat(spendExactInput.replace(/[^0-9.]/g, ''))
      if (isNaN(exactVal) || exactVal < 0) {
        setError('Please enter a valid monthly spend amount.')
        return
      }
      payload.spendExact = exactVal
      payload.spend = exactVal
    }

    onSubmit(payload)
  }

  return (
    <form onSubmit={handleFormSubmit} className="bg-cqi-surface border border-cqi-border rounded-xl p-6 space-y-6">
      <div>
        <h2 className="text-xl font-display font-semibold mb-1 text-cqi-text">Intake Matrix</h2>
        <p className="text-cqi-muted text-xs">Configure the brand parameters to seed the diagnostic engine.</p>
      </div>

      <div className="space-y-4">
        {/* Domain input */}
        <div className="space-y-2">
          <label className="block text-cqi-muted font-medium uppercase tracking-wider text-xs">Shopify Store Domain</label>
          <input
            type="text"
            placeholder="brand.com"
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            disabled={loading}
            className="w-full bg-cqi-surface-2 border border-cqi-border rounded-md px-4 py-2.5 text-sm font-mono text-cqi-text focus:outline-none focus:border-cqi-accent focus:ring-1 focus:ring-cqi-accent placeholder-cqi-muted/50"
          />
        </div>

        {/* Competitor Domain input */}
        <div className="space-y-2">
          <label className="block text-cqi-muted font-medium uppercase tracking-wider text-xs">Competitor Domain (Optional)</label>
          <input
            type="text"
            placeholder="competitorbrand.com"
            value={competitorInput}
            onChange={(e) => setCompetitorInput(e.target.value)}
            disabled={loading}
            className="w-full bg-cqi-surface-2 border border-cqi-border rounded-md px-4 py-2.5 text-sm font-mono text-cqi-text focus:outline-none focus:border-cqi-accent focus:ring-1 focus:ring-cqi-accent placeholder-cqi-muted/50"
          />
        </div>

        {/* Spend Option toggle & inputs */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-cqi-muted font-medium uppercase tracking-wider text-xs">Monthly Ad Spend</span>
            <label className="flex items-center gap-1.5 text-xs text-cqi-muted cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useExactSpend}
                onChange={(e) => setUseExactSpend(e.target.checked)}
                className="rounded border-cqi-border bg-cqi-surface-2 text-cqi-accent focus:ring-0"
              />
              <span>Enter Exact Amount</span>
            </label>
          </div>

          {useExactSpend ? (
            <input
              type="text"
              placeholder="$50,000"
              value={spendExactInput}
              onChange={(e) => setSpendExactInput(e.target.value)}
              disabled={loading}
              className="w-full bg-cqi-surface-2 border border-cqi-border rounded-md px-4 py-2.5 text-sm font-mono text-cqi-text focus:outline-none focus:border-cqi-accent focus:ring-1 focus:ring-cqi-accent placeholder-cqi-muted/50"
            />
          ) : (
            <SliderField
              label=""
              min={5000}
              max={500000}
              step={5000}
              value={spend}
              onChange={setSpend}
              formatValue={(val) => `$${val.toLocaleString()}`}
            />
          )}
        </div>

        {/* AOV */}
        <SliderField
          label="Average Order Value (AOV)"
          min={20}
          max={500}
          step={5}
          value={aov}
          onChange={setAov}
          formatValue={(val) => `$${val}`}
        />

        {/* Return refund rate */}
        <SliderField
          label="Return / Refund Rate"
          min={0.0}
          max={0.6}
          step={0.01}
          value={returnRate}
          onChange={setReturnRate}
          formatValue={(val) => `${Math.round(val * 100)}%`}
        />

        {/* Promo Frequency Dropdown */}
        <div className="space-y-2">
          <label className="block text-cqi-muted font-medium uppercase tracking-wider text-xs">Promo / Coupon Frequency</label>
          <select
            value={promoFrequency}
            onChange={(e) => setPromoFrequency(parseFloat(e.target.value))}
            disabled={loading}
            className="w-full bg-cqi-surface-2 border border-cqi-border rounded-md px-4 py-2.5 text-sm text-cqi-text focus:outline-none focus:border-cqi-accent focus:ring-1 focus:ring-cqi-accent"
          >
            <option value="0.0">Never (0%)</option>
            <option value="0.25">Rare (25%)</option>
            <option value="0.5">Sometimes (50%)</option>
            <option value="0.75">Often (75%)</option>
            <option value="1.0">Always (100%)</option>
          </select>
        </div>

        {/* Vertical Dropdown */}
        <div className="space-y-2">
          <label className="block text-cqi-muted font-medium uppercase tracking-wider text-xs">Vertical (Category)</label>
          <select
            value={vertical}
            onChange={(e) => setVertical(e.target.value)}
            disabled={loading}
            className="w-full bg-cqi-surface-2 border border-cqi-border rounded-md px-4 py-2.5 text-sm text-cqi-text focus:outline-none focus:border-cqi-accent focus:ring-1 focus:ring-cqi-accent"
          >
            <option value="Apparel">Apparel</option>
            <option value="Beauty">Beauty</option>
            <option value="CPG">CPG</option>
            <option value="Supplements">Supplements</option>
            <option value="Digital Products">Digital Products</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="text-cqi-danger text-xs bg-cqi-danger/10 border border-cqi-danger/20 rounded p-2.5 font-mono">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center rounded-md bg-cqi-accent text-cqi-text-inverse text-sm font-semibold px-5 py-3 hover:bg-[color:var(--color-accent-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Initializing Audit...' : 'Run CQI Diagnostic'}
      </button>
    </form>
  )
}
