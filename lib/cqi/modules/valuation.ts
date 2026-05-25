import {
  SliderInputs,
  CategoryMacroBenchmarks,
  ModuleAdSignalOutput,
  ModuleStockoutOutput,
  ModuleAIVisibilityOutput,
  ModuleValuationOutput,
  ValuationResult,
} from '../types'

import {
  computeAnnualRevenue,
  computeValuationBand,
  computeRiskDiscount,
  computeEquityLoss,
} from '../financial'

export function buildValuationModule(args: {
  sliders: SliderInputs
  macro: CategoryMacroBenchmarks
  modules: {
    adSignal: ModuleAdSignalOutput | null
    stockout: ModuleStockoutOutput | null
    aiVisibility: ModuleAIVisibilityOutput | null
  }
}): { valuation: ValuationResult; moduleOutput: ModuleValuationOutput } {
  const { sliders, macro, modules } = args

  const annualRevenue = computeAnnualRevenue(sliders, macro)
  const { bear, base, bull } = computeValuationBand(annualRevenue, macro)
  const riskDiscountPercent = computeRiskDiscount(sliders, macro, modules)
  const equityLoss = computeEquityLoss(base, riskDiscountPercent)

  const valuation: ValuationResult = {
    annualRevenue,
    idealValueBear: bear,
    idealValueBase: base,
    idealValueBull: bull,
    riskDiscountPercent,
    equityLoss,
  }

  const dreamStateDescription =
    'The business operates at target margins with clean signals, zero structural stockout waste, and full AI visibility, so its valuation reflects its true earning power rather than avoidable leaks.'

  const dreamStateDollarImpact = equityLoss // in v1, recover discounted equity

  const moduleOutput: ModuleValuationOutput = {
    annualRevenue,
    idealValueBase: base,
    idealValueBear: bear,
    idealValueBull: bull,
    riskDiscountPercent,
    equityLoss,
    dreamStateDescription,
    dreamStateDollarImpact,
  }

  return { valuation, moduleOutput }
}
