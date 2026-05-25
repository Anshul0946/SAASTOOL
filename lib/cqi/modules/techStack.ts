import {
  NormalizedStoreData,
  ModuleAdSignalOutput,
  ModuleStockoutOutput,
  ModuleTechStackOutput,
} from '../types'

export const PREMIUM_TOOL_COSTS: Record<string, { label: string; annualCost: number }> = {
  'triple whale': { label: 'Triple Whale', annualCost: 6000 },
  'elevar': { label: 'Elevar', annualCost: 4000 },
  'lifetimely': { label: 'Lifetimely', annualCost: 3000 },
  'klaviyo': { label: 'Klaviyo', annualCost: 3500 },
  'postscript': { label: 'Postscript', annualCost: 3000 },
  'attentive': { label: 'Attentive', annualCost: 4000 },
  'reviews.io': { label: 'Reviews.io', annualCost: 2500 },
  'okendo': { label: 'Okendo', annualCost: 2500 },
  'judge.me': { label: 'Judge.me', annualCost: 1000 },
}

export function buildTechStackModule(args: {
  normalized: NormalizedStoreData
  adSignal: ModuleAdSignalOutput | null
  stockout: ModuleStockoutOutput | null
}): ModuleTechStackOutput {
  const apps = args.normalized.techStack?.apps || []
  const detectedPremiumTools: string[] = []

  for (const appName of apps) {
    const lower = appName.toLowerCase()
    for (const key of Object.keys(PREMIUM_TOOL_COSTS)) {
      if (lower.includes(key)) {
        const label = PREMIUM_TOOL_COSTS[key].label
        if (!detectedPremiumTools.includes(label)) {
          detectedPremiumTools.push(label)
        }
      }
    }
  }

  let estimatedAnnualSaasSpend = 0
  for (const label of detectedPremiumTools) {
    const entry = Object.values(PREMIUM_TOOL_COSTS).find(
      (tool) => tool.label === label
    )
    if (entry) {
      estimatedAnnualSaasSpend += entry.annualCost
    }
  }

  const hasPremiumTools = detectedPremiumTools.length > 0
  const adSignal = args.adSignal
  const stockout = args.stockout

  const adSignalLeak =
    !!adSignal &&
    (adSignal.signalDistortionPercent >= 30 ||
      adSignal.couponDependencyImpact >= 50)

  const stockoutLeak =
    !!stockout &&
    (stockout.estimatedMonthlyWaste > 0 ||
      stockout.variantDeficitShare > 0.2)

  const leaksExistDespiteTools = hasPremiumTools && (adSignalLeak || stockoutLeak)
  const toolsUnderutilized = leaksExistDespiteTools ? [...detectedPremiumTools] : []

  const dreamStateDescription =
    'Your analytics and marketing tools work in concert to eliminate basic signal and inventory leaks, so every dollar of SaaS spend amplifies clean ROAS rather than masking structural issues.'

  let dreamStateDollarImpact = 0
  if (leaksExistDespiteTools) {
    const stockoutWaste = stockout?.estimatedMonthlyWaste ?? 0
    dreamStateDollarImpact = stockoutWaste * 12 + estimatedAnnualSaasSpend
  }

  return {
    detectedPremiumTools,
    estimatedAnnualSaasSpend,
    toolsUnderutilized,
    leaksExistDespiteTools,
    dreamStateDescription,
    dreamStateDollarImpact,
  }
}
