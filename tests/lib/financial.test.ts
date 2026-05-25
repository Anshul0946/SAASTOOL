import { describe, it, expect } from 'vitest'
import {
  computeAnnualRevenue,
  computeValuationBand,
  computeRiskDiscount,
  computeEquityLoss,
} from '../../lib/cqi/financial'
import type {
  SliderInputs,
  CategoryMacroBenchmarks,
  ModuleAdSignalOutput,
  ModuleStockoutOutput,
  ModuleAIVisibilityOutput,
} from '../../lib/cqi/types'

describe('CQI Financial Logic - Unit Tests', () => {
  const defaultMacro: CategoryMacroBenchmarks = {
    cpc: 1.25,
    conversionRate: 0.025,
    bearMultiple: 1.5,
    baseMultiple: 2.5,
    bullMultiple: 4.0,
    requiredMargin: 0.60,
  }

  describe('computeAnnualRevenue', () => {
    it('applies the $1M floor when computed revenue is below $1,000,000', () => {
      const sliders: SliderInputs = {
        spend: 10000, // low spend
        aov: 50,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
      }
      // revenue/mo = (10000 / 1.25) * 0.025 * 50 = 8000 * 0.025 * 50 = 200 * 50 = 10000
      // annual = 120,000 -> floor to 1,000,000
      const revenue = computeAnnualRevenue(sliders, defaultMacro)
      expect(revenue).toBe(1000000)
    })

    it('returns exact computed revenue if above the $1M floor', () => {
      const sliders: SliderInputs = {
        spend: 100000, // high spend
        aov: 100,
        returnRate: 0.1,
        promoFrequency: 0.2,
        vertical: 'Apparel',
      }
      // revenue/mo = (100000 / 1.25) * 0.025 * 100 = 80000 * 0.025 * 100 = 2000 * 100 = 200000
      // annual = 2,400,000
      const revenue = computeAnnualRevenue(sliders, defaultMacro)
      expect(revenue).toBe(2400000)
    })

    it('returns 0 for negative or invalid parameters', () => {
      const sliders = { spend: -50, aov: 0 } as SliderInputs
      const revenue = computeAnnualRevenue(sliders, defaultMacro)
      expect(revenue).toBe(0)
    })
  })

  describe('computeValuationBand', () => {
    it('applies multiples to annual revenue correctly', () => {
      const band = computeValuationBand(2000000, defaultMacro)
      expect(band.bear).toBe(2000000 * 1.5)
      expect(band.base).toBe(2000000 * 2.5)
      expect(band.bull).toBe(2000000 * 4.0)
    })
  })

  describe('computeRiskDiscount', () => {
    it('returns 0% risk discount when all gaps are zero', () => {
      // actual margin = 0.65 * (1 - 0) = 0.65. macro.requiredMargin = 0.60 -> actual margin > required -> margin gap = 0
      const sliders: SliderInputs = {
        spend: 30000,
        aov: 100,
        returnRate: 0.0, // actual margin = 0.65
        promoFrequency: 0.0,
        vertical: 'Apparel',
      }

      const macro: CategoryMacroBenchmarks = {
        ...defaultMacro,
        requiredMargin: 0.60, // actual margin 0.65 >= 0.60 -> margin gap 0
      }

      const modules = {
        adSignal: { signalDistortionPercent: 0 } as unknown as ModuleAdSignalOutput,
        stockout: { variantDeficitShare: 0 } as unknown as ModuleStockoutOutput,
        aiVisibility: { indexScore: 100 } as unknown as ModuleAIVisibilityOutput,
      }

      const risk = computeRiskDiscount(sliders, macro, modules)
      expect(risk).toBe(0)
    })

    it('clamps risk discount to maximum 85% for severe gaps', () => {
      const sliders: SliderInputs = {
        spend: 30000,
        aov: 100,
        returnRate: 0.6, // bad margin: actual = 0.65 * 0.4 = 0.26
        promoFrequency: 1.0,
        vertical: 'Apparel',
      }

      const macro: CategoryMacroBenchmarks = {
        ...defaultMacro,
        requiredMargin: 0.85, // huge gap: required (0.85) vs actual (0.26) -> margin gap near 70%
      }

      const modules = {
        adSignal: { signalDistortionPercent: 100 } as unknown as ModuleAdSignalOutput, // signal gap = 1.0 (weight 0.2)
        stockout: { variantDeficitShare: 1.0 } as unknown as ModuleStockoutOutput,      // stockout gap = 1.0 (weight 0.25)
        aiVisibility: { indexScore: 0 } as unknown as ModuleAIVisibilityOutput,        // AI gap = 1.0 (weight 0.2)
      }

      const risk = computeRiskDiscount(sliders, macro, modules)
      // Composite: margin gap * 0.35 + 0.25 + 0.2 + 0.2 -> will exceed 85%
      expect(risk).toBe(85)
    })
  })

  describe('computeEquityLoss', () => {
    it('scales linearly with risk discount percentage', () => {
      const lossAt20 = computeEquityLoss(1000000, 20)
      const lossAt40 = computeEquityLoss(1000000, 40)
      expect(lossAt20).toBe(200000)
      expect(lossAt40).toBe(400000)
    })
  })
})
