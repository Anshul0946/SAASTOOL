import { SliderInputs, NormalizedStoreData, ModuleOutputs, CQIScore } from './types'

export function computeSimpleCQI(sliders: SliderInputs): CQIScore {
  let grade = 75

  // Penalty for high promo frequency (0–1)
  grade -= sliders.promoFrequency * 20

  // Penalty for high return rate (0–1)
  if (sliders.returnRate > 0.3) {
    grade -= (sliders.returnRate - 0.3) * 50
  }

  // Clamp
  if (grade > 100) grade = 100
  if (grade < 0) grade = 0

  const roundedGrade = Math.round(grade)

  let label = 'Capital Destruction Risk'
  if (roundedGrade >= 85) {
    label = 'Asset Compounder'
  } else if (roundedGrade >= 70) {
    label = 'Efficiency Opportunity'
  } else if (roundedGrade >= 55) {
    label = 'Signal Contaminated'
  } else if (roundedGrade >= 40) {
    label = 'Structurally Leaking'
  }

  return { grade: roundedGrade, label }
}

export function computeCQIScore(
  normalized: NormalizedStoreData,
  modules: ModuleOutputs,
  _verticalConfig?: Record<string, unknown>
): CQIScore {
  const { sliders } = normalized
  let grade = 75

  // Baseline from Part 1
  grade -= sliders.promoFrequency * 20
  if (sliders.returnRate > 0.3) {
    grade -= (sliders.returnRate - 0.3) * 50
  }

  // Penalty from Module 1 (Ad Signal Contamination)
  if (modules.adSignal) {
    const { signalDistortionPercent, couponDependencyImpact } = modules.adSignal
    
    // Penalize if signal distortion exceeds 40% (max 15 points penalty)
    if (signalDistortionPercent > 40) {
      grade -= (signalDistortionPercent - 40) * 0.25
    }

    // Penalize if coupon dependency impact exceeds 50% (max 10 points penalty)
    if (couponDependencyImpact > 50) {
      grade -= (couponDependencyImpact - 50) * 0.2
    }
  }

  // Clamp
  if (grade > 100) grade = 100
  if (grade < 0) grade = 0

  const roundedGrade = Math.round(grade)

  let label = 'Capital Destruction Risk'
  if (roundedGrade >= 85) {
    label = 'Asset Compounder'
  } else if (roundedGrade >= 70) {
    label = 'Efficiency Opportunity'
  } else if (roundedGrade >= 55) {
    label = 'Signal Contaminated'
  } else if (roundedGrade >= 40) {
    label = 'Structurally Leaking'
  }

  return { grade: roundedGrade, label }
}
