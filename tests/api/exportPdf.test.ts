import { describe, it, expect, vi } from 'vitest'
import { POST } from '../../app/api/export-pdf/route'
import { NextRequest } from 'next/server'

// Mock the cache client
vi.mock('../../lib/data/supabase/client', () => ({
  getAuditFromCache: vi.fn((domain) => {
    if (domain === 'nonexistent.com') {
      return Promise.resolve(null)
    }
    return Promise.resolve({
      store: {
        domain: 'testbrand.com',
        brandName: 'TESTBRAND',
        sliders: { vertical: 'Apparel' },
        quantitativeMetrics: {
          productCount: 10,
          variantCount: 50,
          activeMetaAds: 5,
          activeGoogleAds: 3,
          activeTikTokAds: 2,
        },
      },
      sliders: { spend: 30000, aov: 100, returnRate: 0.1, promoFrequency: 0.2, vertical: 'Apparel' },
      cqi: { grade: 78, label: 'Efficiency Opportunity' },
      valuation: {
        annualRevenue: 1200000,
        idealValueBear: 1800000,
        idealValueBase: 3000000,
        idealValueBull: 4800000,
        riskDiscountPercent: 35.5,
        equityLoss: 1065000,
      },
      modules: {
        adSignal: {
          signalDistortionPercent: 41.5,
          couponDependencyImpact: 50,
          realUnitProfit: 65,
          passedPixelValue: 100,
          dreamStateDollarImpact: 200000,
        },
        stockout: {
          variantDeficitShare: 0.3,
          estimatedMonthlyWaste: 9000,
          conflictUrls: [{ url: 'https://testbrand.com/products/shoe', adNetwork: 'Meta', stockoutRatio: 0.5 }],
        },
        techStack: {
          estimatedAnnualSaasSpend: 9500,
          leaksExistDespiteTools: true,
          detectedPremiumTools: ['Triple Whale', 'Klaviyo'],
          dreamStateDollarImpact: 117500,
        },
        aiVisibility: {
          indexScore: 60,
          schemaValid: false,
          crawlableReviews: true,
          dreamStateDollarImpact: 20000,
        },
        valuation: {
          riskDiscountPercent: 35.5,
          idealValueBase: 3000000,
          equityLoss: 1065000,
        },
      },
      evidenceConfidenceScore: 40,
      dataMode: 'partial',
      runId: 'run_test_123',
      createdAt: '2026-05-25T12:00:00Z',
    })
  }),
}))

describe('PDF Export API Integration Tests', () => {
  it('returns 404 error if domain is not found in cache database', async () => {
    const req = new NextRequest('http://localhost:3000/api/export-pdf', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'nonexistent.com',
      }),
    })

    const response = await POST(req)
    expect(response.status).toBe(404)

    const data = await response.json()
    expect(data.error).toBe('No report found for this domain')
  })

  it('returns 200 and a valid PDF buffer for an existing audit domain', async () => {
    const req = new NextRequest('http://localhost:3000/api/export-pdf', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'testbrand.com',
      }),
    })

    const response = await POST(req)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/pdf')
    expect(response.headers.get('content-disposition')).toContain('cqi-testbrand.com.pdf')

    const blob = await response.blob()
    expect(blob.size).toBeGreaterThan(0)
  })

  it('returns 400 bad request for empty or invalid domain input parameters', async () => {
    const req = new NextRequest('http://localhost:3000/api/export-pdf', {
      method: 'POST',
      body: JSON.stringify({
        domain: '',
      }),
    })

    const response = await POST(req)
    expect(response.status).toBe(400)
  })
})
