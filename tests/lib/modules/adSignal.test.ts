import { describe, it, expect } from 'vitest'
import { buildAdSignalModule } from '../../../lib/cqi/modules/adSignal'
import type { NormalizedStoreData } from '../../../lib/cqi/types'

describe('Module 1: Ad Signal Contamination Matrix - buildAdSignalModule', () => {
  it('computes low signal distortion for modest refund and promo inputs', () => {
    const storeData = {
      domain: 'lowleak.com',
      sliders: {
        spend: 20000,
        aov: 100,
        returnRate: 0.05, // 5% returns
        promoFrequency: 0.1, // rare discounts
        vertical: 'Apparel',
      },
    } as NormalizedStoreData

    const output = buildAdSignalModule(storeData)

    expect(output.passedPixelValue).toBe(100)
    expect(output.realUnitProfit).toBe(100 * 0.65 * 0.95) // 61.75
    expect(output.signalDistortionPercent).toBeCloseTo(38.25, 2)
    expect(output.couponDependencyImpact).toBe(10)
    expect(output.topContaminationSources).not.toContain('High reliance on discount codes')
  })

  it('computes high signal distortion and adds warnings for high returns and promos', () => {
    const storeData = {
      domain: 'highleak.com',
      sliders: {
        spend: 20000,
        aov: 100,
        returnRate: 0.45, // 45% returns
        promoFrequency: 0.8, // high discount reliance
        vertical: 'Apparel',
      },
    } as NormalizedStoreData

    const output = buildAdSignalModule(storeData)

    expect(output.passedPixelValue).toBe(100)
    expect(output.realUnitProfit).toBe(100 * 0.65 * 0.55) // 35.75
    expect(output.signalDistortionPercent).toBeCloseTo(64.25, 2)
    expect(output.couponDependencyImpact).toBe(80)
    
    expect(output.topContaminationSources).toContain('Unit economics vs pixel value are significantly misaligned')
    expect(output.topContaminationSources).toContain('High reliance on discount codes')
  })

  it('handles zero AOV safely without division by zero errors', () => {
    const storeData = {
      domain: 'zeroaov.com',
      sliders: {
        spend: 10000,
        aov: 0,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
      },
    } as NormalizedStoreData

    const output = buildAdSignalModule(storeData)

    expect(output.passedPixelValue).toBe(0)
    expect(output.realUnitProfit).toBe(0)
    expect(output.signalDistortionPercent).toBe(0)
    expect(output.couponDependencyImpact).toBe(20)
  })
})
