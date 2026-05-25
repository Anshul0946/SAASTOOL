import { NormalizedStoreData, ModuleAdSignalOutput } from '../types'

export function buildAdSignalModule(
  normalized: NormalizedStoreData
): ModuleAdSignalOutput {
  const { sliders } = normalized
  const { aov, returnRate, promoFrequency } = sliders

  const grossMarginApprox = 0.65
  const realUnitProfit = aov * grossMarginApprox * (1 - returnRate)
  const passedPixelValue = aov

  // Prevent division by zero if AOV is 0
  const distortionRaw = passedPixelValue > 0
    ? 1 - (realUnitProfit / passedPixelValue)
    : 0

  const signalDistortionPercent = Math.max(0, Math.min(1, distortionRaw)) * 100
  const couponDependencyImpact = promoFrequency * 100

  const topContaminationSources: string[] = []
  if (signalDistortionPercent > 40) {
    topContaminationSources.push('Unit economics vs pixel value are significantly misaligned')
  }
  if (couponDependencyImpact > 50) {
    topContaminationSources.push('High reliance on discount codes')
  }

  const dreamStateDescription =
    'Your ad platforms optimize directly on net profit per order, with clean events that reflect true contribution margin and minimal coupon distortion.'

  const dreamStateDollarImpact = 0 // Tied to valuation in a later part

  return {
    passedPixelValue,
    realUnitProfit,
    signalDistortionPercent,
    couponDependencyImpact,
    topContaminationSources,
    dreamStateDescription,
    dreamStateDollarImpact,
  }
}
