import { describe, it, expect } from 'vitest'
import { buildStockoutModule } from '../../../lib/cqi/modules/stockout'
import type { NormalizedStoreData } from '../../../lib/cqi/types'

describe('Module 2: Best-Seller Stockout Conflict Ledger - buildStockoutModule', () => {
  it('handles empty inputs and returns zeros gracefully without throwing', () => {
    const normalized = {
      domain: 'emptybrand.com',
      sliders: { spend: 20000 },
      products: [],
    } as unknown as NormalizedStoreData

    const output = buildStockoutModule({
      normalized,
      metaAds: [],
      googleAds: [],
      tiktokAds: [],
    })

    expect(output.conflictUrls).toEqual([])
    expect(output.estimatedMonthlyWaste).toBe(0)
    expect(output.variantDeficitShare).toBe(0)
    expect(output.dreamStateDollarImpact).toBe(0)
  })

  it('computes moderate stockout wasted ad spend correctly', () => {
    const products = [
      {
        id: 1,
        title: 'Best Seller 1',
        handle: 'best-seller-1',
        variants: [
          { id: 10, title: 'S', price: '20.00', available: true },
          { id: 11, title: 'M', price: '20.00', available: false }, // OOS
        ],
      },
    ]

    const normalized = {
      domain: 'moderatebrand.com',
      sliders: { spend: 50000 },
      products,
    } as unknown as NormalizedStoreData

    const metaAds = [
      { id: 'ad_1', creativeType: 'image', destinationUrl: 'https://moderatebrand.com/products/best-seller-1' },
    ]

    const output = buildStockoutModule({
      normalized,
      metaAds,
      googleAds: [],
      tiktokAds: [],
    })

    // 1 variant out of 2 is OOS -> stockout ratio = 0.5
    // stockout ratio 0.5 > 0.4 -> conflict URL
    expect(output.conflictUrls.length).toBe(1)
    expect(output.conflictUrls[0].url).toBe('https://moderatebrand.com/products/best-seller-1')
    expect(output.conflictUrls[0].stockoutRatio).toBe(0.5)

    // wasted share = 0.5 -> waste = 0.5 * 50000 = 25000
    expect(output.estimatedMonthlyWaste).toBe(25000)
    expect(output.variantDeficitShare).toBe(0.5)
    expect(output.dreamStateDollarImpact).toBe(25000)
  })

  it('returns zero waste if stockout ratios are below threshold (<= 0.4)', () => {
    const products = [
      {
        id: 1,
        title: 'Best Seller 1',
        handle: 'best-seller-1',
        variants: [
          { id: 10, title: 'S', price: '20.00', available: true },
          { id: 11, title: 'M', price: '20.00', available: true },
          { id: 12, title: 'L', price: '20.00', available: true },
          { id: 13, title: 'XL', price: '20.00', available: false }, // 1/4 OOS = 25%
        ],
      },
    ]

    const normalized = {
      domain: 'healthybrand.com',
      sliders: { spend: 40000 },
      products,
    } as unknown as NormalizedStoreData

    const metaAds = [
      { id: 'ad_1', creativeType: 'image', destinationUrl: 'https://healthybrand.com/products/best-seller-1' },
    ]

    const output = buildStockoutModule({
      normalized,
      metaAds,
      googleAds: [],
      tiktokAds: [],
    })

    // 25% stockout <= 40% -> not a conflict URL
    expect(output.conflictUrls.length).toBe(0)
    expect(output.estimatedMonthlyWaste).toBe(0)
    expect(output.variantDeficitShare).toBe(0.25)
  })
})
