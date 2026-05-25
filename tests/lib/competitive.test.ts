import { describe, it, expect, vi } from 'vitest'
import { runCompetitorBenchmark } from '../../lib/cqi/competitive'
import type { SliderInputs, CategoryMacroBenchmarks } from '../../lib/cqi/types'

// Mock the apify Shopify storefront analyzer
vi.mock('../../lib/data/apify/shopifyAnalyzer', () => ({
  getShopifyStoreData: vi.fn((domain) => {
    if (domain === 'nonshopify.com') {
      return Promise.resolve({
        isShopify: false,
        domain,
        apps: [],
        pixels: [],
        products: [],
      })
    }
    return Promise.resolve({
      isShopify: true,
      domain,
      name: 'COMPETITOR BRAND',
      apps: ['Klaviyo', 'Elevar'],
      pixels: ['TikTok Pixel'],
      products: [
        {
          id: 101,
          title: 'Competitor Shoe',
          handle: 'competitor-shoe',
          variants: [
            { id: 201, title: '8', price: '120.00', available: true },
          ],
        },
      ],
    })
  }),
}))

// Mock other ad libraries
vi.mock('../../lib/data/apify/metaAds', () => ({
  getMetaAds: vi.fn(() =>
    Promise.resolve([
      { id: 'ad_meta_10', creativeType: 'video', destinationUrl: 'https://competitor.com/products/shoe' },
    ])
  ),
}))

vi.mock('../../lib/data/apify/googleAds', () => ({
  getGoogleAds: vi.fn(() => Promise.resolve([])),
}))

vi.mock('../../lib/data/apify/tiktokAds', () => ({
  getTikTokAds: vi.fn(() => Promise.resolve([])),
}))

describe('runCompetitorBenchmark Unit Tests', () => {
  const sliders: SliderInputs = {
    spend: 30000,
    aov: 100,
    returnRate: 0.1,
    promoFrequency: 0.2,
    vertical: 'Apparel',
  }

  const macro: CategoryMacroBenchmarks = {
    cpc: 1.0,
    conversionRate: 0.02,
    bearMultiple: 1.5,
    baseMultiple: 2.5,
    bullMultiple: 4.0,
    requiredMargin: 0.6,
  }

  it('returns null if competitor brand is not on Shopify', async () => {
    const result = await runCompetitorBenchmark('nonshopify.com', sliders, macro)
    expect(result).toBeNull()
  })

  it('returns a populated CompetitorBenchmark if competitor brand is on Shopify', async () => {
    const result = await runCompetitorBenchmark('competitor.com', sliders, macro)
    expect(result).not.toBeNull()
    expect(result?.domain).toBe('competitor.com')
    expect(result?.cqiGrade).toBeGreaterThan(0)
    expect(result?.activeAdsTotal).toBe(1) // 1 meta ad, 0 google, 0 tiktok
    expect(result?.baseValuationEstimate).toBe(1000000 * 2.5) // (30000 / 1.0) * 0.02 * 100 = 60000/mo * 12 = 720000 -> 1M floor * 2.5
    expect(result?.aiVisibilityIndex).toBeNull()
  })
})
