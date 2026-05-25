import { describe, it, expect } from 'vitest'
import { buildTechStackModule } from '../../../lib/cqi/modules/techStack'
import type {
  NormalizedStoreData,
  ModuleAdSignalOutput,
  ModuleStockoutOutput,
} from '../../../lib/cqi/types'

describe('Module 3: Tech Stack Redundancy Paradox - buildTechStackModule', () => {
  it('handles scenario with no premium tools', () => {
    const normalized = {
      techStack: {
        apps: ['Random App 1', 'Shopify Flow'],
        pixels: [],
      },
    } as unknown as NormalizedStoreData

    const adSignal = {
      signalDistortionPercent: 45,
      couponDependencyImpact: 60,
    } as unknown as ModuleAdSignalOutput

    const stockout = {
      estimatedMonthlyWaste: 5000,
      variantDeficitShare: 0.5,
    } as unknown as ModuleStockoutOutput

    const output = buildTechStackModule({
      normalized,
      adSignal,
      stockout,
    })

    expect(output.detectedPremiumTools).toEqual([])
    expect(output.estimatedAnnualSaasSpend).toBe(0)
    expect(output.leaksExistDespiteTools).toBe(false)
    expect(output.toolsUnderutilized).toEqual([])
    expect(output.dreamStateDollarImpact).toBe(0)
  })

  it('handles premium tools without active leaks', () => {
    const normalized = {
      techStack: {
        apps: ['Triple Whale App', 'Klaviyo Marketing', 'Okendo Reviews'],
        pixels: [],
      },
    } as unknown as NormalizedStoreData

    const adSignal = {
      signalDistortionPercent: 15, // below 30
      couponDependencyImpact: 20, // below 50
    } as unknown as ModuleAdSignalOutput

    const stockout = {
      estimatedMonthlyWaste: 0, // no waste
      variantDeficitShare: 0.1, // below 0.2
    } as unknown as ModuleStockoutOutput

    const output = buildTechStackModule({
      normalized,
      adSignal,
      stockout,
    })

    expect(output.detectedPremiumTools).toContain('Triple Whale')
    expect(output.detectedPremiumTools).toContain('Klaviyo')
    expect(output.detectedPremiumTools).toContain('Okendo')
    expect(output.estimatedAnnualSaasSpend).toBe(6000 + 3500 + 2500) // 12000
    expect(output.leaksExistDespiteTools).toBe(false)
    expect(output.toolsUnderutilized).toEqual([])
    expect(output.dreamStateDollarImpact).toBe(0)
  })

  it('handles premium tools with active ad signal leaks', () => {
    const normalized = {
      techStack: {
        apps: ['Elevar Tracking', 'attentive'],
        pixels: [],
      },
    } as unknown as NormalizedStoreData

    const adSignal = {
      signalDistortionPercent: 40, // high leak
      couponDependencyImpact: 10,
    } as unknown as ModuleAdSignalOutput

    const stockout = {
      estimatedMonthlyWaste: 0,
      variantDeficitShare: 0.05,
    } as unknown as ModuleStockoutOutput

    const output = buildTechStackModule({
      normalized,
      adSignal,
      stockout,
    })

    expect(output.detectedPremiumTools).toContain('Elevar')
    expect(output.detectedPremiumTools).toContain('Attentive')
    expect(output.estimatedAnnualSaasSpend).toBe(4000 + 4000) // 8000
    expect(output.leaksExistDespiteTools).toBe(true)
    expect(output.toolsUnderutilized).toEqual(['Elevar', 'Attentive'])
    // waste * 12 + spend = 0 * 12 + 8000 = 8000
    expect(output.dreamStateDollarImpact).toBe(8000)
  })

  it('handles premium tools with active stockout leaks', () => {
    const normalized = {
      techStack: {
        apps: ['Postscript SMS', 'Judge.me Product Reviews'],
        pixels: [],
      },
    } as unknown as NormalizedStoreData

    const adSignal = {
      signalDistortionPercent: 5,
      couponDependencyImpact: 15,
    } as unknown as ModuleAdSignalOutput

    const stockout = {
      estimatedMonthlyWaste: 1500, // active stockout leak
      variantDeficitShare: 0.1,
    } as unknown as ModuleStockoutOutput

    const output = buildTechStackModule({
      normalized,
      adSignal,
      stockout,
    })

    expect(output.detectedPremiumTools).toContain('Postscript')
    expect(output.detectedPremiumTools).toContain('Judge.me')
    expect(output.estimatedAnnualSaasSpend).toBe(3000 + 1000) // 4000
    expect(output.leaksExistDespiteTools).toBe(true)
    expect(output.toolsUnderutilized).toEqual(['Postscript', 'Judge.me'])
    // waste * 12 + spend = 1500 * 12 + 4000 = 18000 + 4000 = 22000
    expect(output.dreamStateDollarImpact).toBe(22000)
  })
})
