import { describe, it, expect, vi } from 'vitest'
import { POST } from '../../app/api/audit/route'
import { NextRequest } from 'next/server'

// Mock the Shopify storefront scraper returning a 50% OOS product
vi.mock('../../lib/data/apify/shopifyAnalyzer', () => ({
  getShopifyStoreData: vi.fn((domain) =>
    Promise.resolve({
      isShopify: true,
      domain,
      name: 'TESTBRAND',
      apps: ['Loox', 'Triple Whale', 'Klaviyo'],
      pixels: ['Facebook Pixel'],
      products: [
        {
          id: 1,
          title: 'Cool T-Shirt',
          handle: 'cool-t-shirt',
          variants: [
            { id: 10, title: 'S', price: '25.00', available: true },
            { id: 11, title: 'M', price: '25.00', available: false }, // OOS (50% OOS ratio)
          ],
        },
      ],
    })
  ),
}))

// Mock ad scrappers
vi.mock('../../lib/data/apify/metaAds', () => ({
  getMetaAds: vi.fn(() =>
    Promise.resolve([
      { id: 'ad_meta_1', creativeType: 'image', destinationUrl: 'https://testbrand.com/products/cool-t-shirt' },
    ])
  ),
}))

vi.mock('../../lib/data/apify/googleAds', () => ({
  getGoogleAds: vi.fn(() => Promise.resolve([])),
}))

vi.mock('../../lib/data/apify/tiktokAds', () => ({
  getTikTokAds: vi.fn(() => Promise.resolve([])),
}))

vi.mock('../../lib/data/apify/reviews', () => ({
  getReviewSentiment: vi.fn(() =>
    Promise.resolve({
      reviewDensity: 'high',
      reviewDensityNumeric: 1.0,
      sentimentScore: 0.8,
      complaintThemes: [],
      crawlableReviews: true,
    })
  ),
}))

vi.mock('../../lib/data/apify/googleSearch', () => ({
  getCategoryBenchmarks: vi.fn(() =>
    Promise.resolve({
      cpc: 1.0,
      conversionRate: 0.02,
      bearMultiple: 1.5,
      baseMultiple: 2.5,
      bullMultiple: 4.0,
      requiredMargin: 0.60,
    })
  ),
  getBrandPRContext: vi.fn(() => Promise.resolve(null)),
}))

// Mock NIM AI client
vi.mock('../../lib/data/nim/client', () => ({
  callAIModel: vi.fn((systemPrompt, userContent) => {
    const input = JSON.parse(userContent)
    return Promise.resolve(
      JSON.stringify({
        domain: input.sliders.domain || 'testbrand.com',
        brandName: 'TESTBRAND',
        sliders: input.sliders,
        quantitativeMetrics: {
          productCount: 1,
          variantCount: 2,
          activeMetaAds: 1,
          activeGoogleAds: 0,
          activeTikTokAds: 0,
          estimatedTraffic: null,
        },
        techStack: {
          apps: ['Loox', 'Triple Whale', 'Klaviyo'],
          pixels: ['Facebook Pixel'],
        },
        aiReadability: {
          productSchemaPresent: true,
          reviewSchemaPresent: false,
          orgSchemaPresent: false,
          crawlableReviews: false,
          missingSchemaTypes: ['Organization', 'Review'],
        },
      })
    )
  }),
}))

// Mock Supabase Cache Client
vi.mock('../../lib/data/supabase/client', () => ({
  getAuditFromCache: vi.fn(() => Promise.resolve(null)),
  saveAuditResult: vi.fn(() => Promise.resolve()),
}))

describe('Audit Route Integration Test', () => {
  it('successfully executes the audit pipeline and calculates Module 1 & Module 2 outputs', async () => {
    const req = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'https://testbrand.com',
        spend: 30000,
        aov: 100,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
      }),
    })

    const response = await POST(req)
    expect(response.status).toBe(200)

    const data = await response.json()
    expect(data.store.domain).toBe('testbrand.com')
    expect(data.dataMode).toBe('partial')
    expect(data.evidenceState.ads).toBe(true)

    // Module 1 assertions
    expect(data.modules.adSignal).not.toBeNull()
    expect(data.modules.adSignal.passedPixelValue).toBe(100)
    expect(data.modules.adSignal.realUnitProfit).toBe(100 * 0.65 * 0.9)
    expect(data.modules.adSignal.signalDistortionPercent).toBeCloseTo(41.5, 1)

    // Module 2 assertions
    expect(data.modules.stockout).not.toBeNull()
    expect(data.modules.stockout.conflictUrls.length).toBe(1)
    expect(data.modules.stockout.conflictUrls[0].url).toBe('https://testbrand.com/products/cool-t-shirt')
    expect(data.modules.stockout.conflictUrls[0].stockoutRatio).toBe(0.5)
    expect(data.modules.stockout.variantDeficitShare).toBe(0.5)
    // 50% stockout waste on 30000 spend -> 15000
    expect(data.modules.stockout.estimatedMonthlyWaste).toBe(15000)
    expect(data.modules.stockout.dreamStateDollarImpact).toBe(15000)

    // Module 3 assertions
    expect(data.modules.techStack).not.toBeNull()
    expect(data.modules.techStack.detectedPremiumTools).toContain('Triple Whale')
    expect(data.modules.techStack.detectedPremiumTools).toContain('Klaviyo')
    expect(data.modules.techStack.estimatedAnnualSaasSpend).toBe(9500)
    expect(data.modules.techStack.leaksExistDespiteTools).toBe(true)
    expect(data.modules.techStack.toolsUnderutilized).toContain('Triple Whale')
    expect(data.modules.techStack.toolsUnderutilized).toContain('Klaviyo')
    expect(data.modules.techStack.dreamStateDollarImpact).toBe(15000 * 12 + 9500) // 189500

    // Module 4 assertions
    expect(data.modules.aiVisibility).not.toBeNull()
    expect(data.modules.aiVisibility.indexScore).toBe(60) // schema(40) + reviews(20) = 60
    expect(data.modules.aiVisibility.schemaValid).toBe(false)
    expect(data.modules.aiVisibility.crawlableReviews).toBe(true)
    expect(data.modules.aiVisibility.missingSchemaTypes).toContain('Organization')
    expect(data.modules.aiVisibility.missingSchemaTypes).toContain('Review')
    expect(data.modules.aiVisibility.dreamStateDollarImpact).toBe((100 - 60) * 500) // 20000

    // Module 5 (Valuation) assertions
    expect(data.valuation).not.toBeNull()
    expect(data.valuation.annualRevenue).toBe(1000000) // floor
    expect(data.valuation.idealValueBear).toBe(1500000)
    expect(data.valuation.idealValueBase).toBe(2500000)
    expect(data.valuation.idealValueBull).toBe(4000000)
    expect(data.valuation.riskDiscountPercent).toBeGreaterThan(0)
    expect(data.valuation.equityLoss).toBeGreaterThan(0)

    expect(data.modules.valuation).not.toBeNull()
    expect(data.modules.valuation.idealValueBase).toBe(2500000)
    expect(data.modules.valuation.equityLoss).toBe(data.valuation.equityLoss)
  })

  it('scales estimated monthly waste proportionally to the spend parameter', async () => {
    const reqLowSpend = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'https://testbrand.com',
        spend: 10000,
        aov: 100,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
      }),
    })

    const reqHighSpend = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'https://testbrand.com',
        spend: 50000,
        aov: 100,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
      }),
    })

    const [resLow, resHigh] = await Promise.all([POST(reqLowSpend), POST(reqHighSpend)])
    const lowData = await resLow.json()
    const highData = await resHigh.json()

    // 50% stockout waste on 10000 -> 5000
    expect(lowData.modules.stockout.estimatedMonthlyWaste).toBe(5000)
    // 50% stockout waste on 50000 -> 25000
    expect(highData.modules.stockout.estimatedMonthlyWaste).toBe(25000)

    // Valuation scales upwards with spend
    expect(lowData.valuation.annualRevenue).toBe(1000000) // floor
    expect(highData.valuation.annualRevenue).toBe(1200000) // (50000/1) * 0.02 * 100 * 12 = 1.2M
    expect(highData.valuation.idealValueBase).toBeGreaterThan(lowData.valuation.idealValueBase)
  })

  it('returns 400 bad request for invalid input configurations', async () => {
    const req = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({
        domain: '',
        spend: -50,
        aov: 75,
        returnRate: 2.5,
        promoFrequency: 0.25,
        vertical: 'Apparel',
      }),
    })

    const response = await POST(req)
    expect(response.status).toBe(400)

    const data = await response.json()
    expect(data.error).toBeDefined()
  })

  it('runs audit pipeline without competitor and asserts competitorBenchmark is null', async () => {
    const req = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'https://testbrand.com',
        spend: 30000,
        aov: 100,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
      }),
    })

    const response = await POST(req)
    expect(response.status).toBe(200)

    const data = await response.json()
    expect(data.modules.competitorBenchmark).toBeNull()
  })

  it('runs audit pipeline with competitor and asserts competitorBenchmark matches expectations and primary brand matches baseline', async () => {
    // 1. Run without competitor to get baseline
    const reqBaseline = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'https://testbrand.com',
        spend: 30000,
        aov: 100,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
      }),
    })

    const resBaseline = await POST(reqBaseline)
    const dataBaseline = await resBaseline.json()

    // 2. Run with competitor
    const reqWithComp = new NextRequest('http://localhost:3000/api/audit', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'https://testbrand.com',
        spend: 30000,
        aov: 100,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
        competitorDomain: 'https://competitorbrand.com',
      }),
    })

    const resWithComp = await POST(reqWithComp)
    expect(resWithComp.status).toBe(200)

    const dataWithComp = await resWithComp.json()

    // Assert competitorBenchmark is present and matches the mock
    expect(dataWithComp.modules.competitorBenchmark).not.toBeNull()
    expect(dataWithComp.modules.competitorBenchmark.domain).toBe('competitorbrand.com')
    expect(dataWithComp.modules.competitorBenchmark.cqiGrade).toBeDefined()
    expect(dataWithComp.modules.competitorBenchmark.baseValuationEstimate).toBe(2500000) // (30000/1.0)*0.02*100*12=720K -> 1M floor * 2.5
    expect(dataWithComp.modules.competitorBenchmark.activeAdsTotal).toBe(1) // 1 meta ad from mock

    // Assert primary brand metrics are unchanged
    expect(dataWithComp.cqi.grade).toBe(dataBaseline.cqi.grade)
    expect(dataWithComp.valuation.idealValueBase).toBe(dataBaseline.valuation.idealValueBase)
    expect(dataWithComp.valuation.equityLoss).toBe(dataBaseline.valuation.equityLoss)
  })
})
