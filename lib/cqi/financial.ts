import {
  SliderInputs,
  CategoryMacroBenchmarks,
  ModuleAdSignalOutput,
  ModuleStockoutOutput,
  ModuleAIVisibilityOutput,
} from './types'

export function computeAnnualRevenue(
  sliders: SliderInputs,
  macro: CategoryMacroBenchmarks
): number {
  const { spend, aov } = sliders
  const { cpc, conversionRate } = macro

  if (cpc <= 0 || conversionRate <= 0 || spend <= 0 || aov <= 0) {
    return 0
  }

  const clicksPerMonth = spend / cpc
  const conversionsPerMonth = clicksPerMonth * conversionRate
  const revenuePerMonth = conversionsPerMonth * aov
  let annualRevenue = revenuePerMonth * 12

  // Apply minimum floor at $1M for reporting
  if (annualRevenue < 1000000) {
    annualRevenue = 1000000
  }

  return annualRevenue
}

export function computeValuationBand(
  annualRevenue: number,
  macro: CategoryMacroBenchmarks
): {
  bear: number
  base: number
  bull: number
} {
  const bear = annualRevenue * macro.bearMultiple
  const base = annualRevenue * macro.baseMultiple
  const bull = annualRevenue * macro.bullMultiple

  return { bear, base, bull }
}

function computeMarginGap(
  sliders: SliderInputs,
  macro: CategoryMacroBenchmarks
): number {
  const grossMarginApprox = 0.65
  const actualMargin = grossMarginApprox * (1 - sliders.returnRate)
  const required = macro.requiredMargin

  if (required <= 0) return 0

  const gap = Math.max(0, required - actualMargin) / required
  return Math.min(1, gap) // 0–1
}

function computeAIReadabilityGap(aiIndex: number): number {
  const gap = Math.max(0, 100 - aiIndex) / 100
  return Math.min(1, gap)
}

function computeSignalContamination(signalDistortionPercent: number): number {
  const v = signalDistortionPercent / 100
  return Math.max(0, Math.min(1, v))
}

export function computeRiskDiscount(
  sliders: SliderInputs,
  macro: CategoryMacroBenchmarks,
  modules: {
    adSignal: ModuleAdSignalOutput | null
    stockout: ModuleStockoutOutput | null
    aiVisibility: ModuleAIVisibilityOutput | null
  }
): number {
  const marginGap = computeMarginGap(sliders, macro)
  const stockoutRatio = modules.stockout?.variantDeficitShare ?? 0
  const aiIndex = modules.aiVisibility?.indexScore ?? 0
  const aiReadabilityGap = computeAIReadabilityGap(aiIndex)
  const signalContamination = computeSignalContamination(
    modules.adSignal?.signalDistortionPercent ?? 0
  )

  let risk =
    marginGap * 0.35 +
    stockoutRatio * 0.25 +
    aiReadabilityGap * 0.2 +
    signalContamination * 0.2

  // Convert to percent
  risk = risk * 100

  // Clamp to [0, 85]
  if (risk < 0) risk = 0
  if (risk > 85) risk = 85

  return risk
}

export function computeEquityLoss(
  idealValueBase: number,
  riskDiscountPercent: number
): number {
  const discount = riskDiscountPercent / 100
  return idealValueBase * discount
}
