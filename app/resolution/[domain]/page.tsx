'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import ResolutionProtocol from '@/components/report/ResolutionProtocol'
import type { NormalizedAuditResult } from '@/lib/cqi/types'

export default function ResolutionPage() {
  const params = useParams()
  const domainParam = params?.domain as string

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [report, setReport] = useState<NormalizedAuditResult | null>(null)

  useEffect(() => {
    if (!domainParam) return

    const fetchReport = async () => {
      try {
        setLoading(true)
        setError('')
        const response = await fetch(`/api/report?domain=${encodeURIComponent(domainParam)}`)

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(`No CQI report found for: ${domainParam}. Please run a diagnostic first.`)
          }
          const errData = await response.json()
          throw new Error(errData.error || 'Failed to fetch the diagnostic report.')
        }

        const data = (await response.json()) as NormalizedAuditResult
        setReport(data)
      } catch (err: unknown) {
        const errorObj = err as Error
        console.error('[Fetch Resolution Error]', errorObj)
        setError(errorObj.message || 'Connection error.')
      } finally {
        setLoading(false)
      }
    }

    fetchReport()
  }, [domainParam])

  return (
    <div className="space-y-8">
      {/* Navigation Header */}
      <nav className="flex justify-between items-center border-b border-cqi-border pb-6">
        <Link
          href={`/report/${encodeURIComponent(domainParam)}`}
          className="inline-flex items-center gap-2 text-xs font-mono text-cqi-muted hover:text-cqi-accent transition-colors"
        >
          <span>←</span> <span>Back to Diagnostic Report</span>
        </Link>
        <span className="font-mono text-[10px] text-cqi-muted uppercase">
          SECURE CHANNEL // RESOLUTION PROTOCOL
        </span>
      </nav>

      {loading && (
        <div className="space-y-6 animate-pulse py-12 text-center font-mono text-sm text-cqi-muted">
          <p className="text-cqi-accent animate-pulse">● Compiling Prioritized Resolution Protocol...</p>
          <div className="h-64 bg-cqi-surface border border-cqi-border rounded-xl"></div>
        </div>
      )}

      {error && (
        <div className="bg-cqi-surface border border-cqi-danger/20 rounded-xl p-8 text-center space-y-4 max-w-xl mx-auto py-12">
          <h4 className="text-sm uppercase font-mono tracking-widest text-cqi-danger font-bold">No Report Found</h4>
          <p className="text-xs text-cqi-muted leading-relaxed">{error}</p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-md bg-cqi-accent text-cqi-text-inverse text-xs font-semibold px-4 py-2.5 hover:bg-[color:var(--color-accent-hover)] transition-colors"
            >
              Run Diagnostic Audit
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && report && (
        <div className="animate-fadeIn">
          <ResolutionProtocol result={report} />
        </div>
      )}
    </div>
  )
}
