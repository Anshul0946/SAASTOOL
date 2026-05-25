import { describe, it, expect } from 'vitest'
import { buildValuationModule } from '../../../lib/cqi/modules/valuation'
import type {
  SliderInputs,
  CategoryMacroBenchmarks,
  ModuleAdSignalOutput,
  ModuleStockoutOutput,
  ModuleAIVisibilityOutput,
} from '../../../lib/cqi/types'

describe('Module 5: Terminal Enterprise Valuation Markdown - buildValuationModule', () => {
  const sliders: SliderInputs = {
    spend: 40000,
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
    requiredMargin: 0.60,
  }

  it('runs valuation module computations and returns results matching schemas', () => {
    // monthly rev = 40000 / 1.0 * 0.02 * 100 = 800 * 100 = 80000
    // annual = 80000 * 12 = 960,000 -> floor to 1,000,000
    // Bear = 1.5M, Base = 2.5M, Bull = 4.0M

    const adSignal = { signalDistortionPercent: 40 } as unknown as ModuleAdSignalOutput
    const stockout = { variantDeficitShare: 0.5 } as unknown as ModuleStockoutOutput
    const aiVisibility = { indexScore: 50 } as unknown as ModuleAIVisibilityOutput

    const output = buildValuationModule({
      sliders,
      macro,
      modules: {
        adSignal,
        stockout,
        aiVisibility,
      },
    })

    expect(output.valuation.annualRevenue).toBe(1000000)
    expect(output.valuation.idealValueBear).toBe(1500000)
    expect(output.valuation.idealValueBase).toBe(2500000)
    expect(output.valuation.idealValueBull).toBe(4000000)

    expect(output.moduleOutput.annualRevenue).toBe(1000000)
    expect(output.moduleOutput.idealValueBase).toBe(2500000)
    expect(output.moduleOutput.riskDiscountPercent).toBeGreaterThan(0)
    expect(output.moduleOutput.equityLoss).toBe(2500000 * (output.moduleOutput.riskDiscountPercent / 100))
    expect(output.moduleOutput.dreamStateDollarImpact).toBe(output.moduleOutput.equityLoss)
    expect(output.moduleOutput.dreamStateDescription).toBeDefined()
  })
})
