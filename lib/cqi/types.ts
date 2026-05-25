export type DataMode = 'full' | 'partial' | 'simulated'

export interface SliderInputs {
  spend: number           // monthly ad spend (slider)
  spendExact?: number     // optional exact spend
  aov: number             // average order value
  returnRate: number      // 0–1
  promoFrequency: number  // 0–1
  vertical: string        // e.g. 'Apparel'
}

export interface CategoryMacroBenchmarks {
  cpc: number                // cost per click, in dollars
  conversionRate: number     // 0–1
  bearMultiple: number       // e.g. 1.5
  baseMultiple: number       // e.g. 2.5
  bullMultiple: number       // e.g. 4
  requiredMargin: number     // 0–1, required gross margin band (e.g. 0.6)
}

export interface QuantitativeMetrics {
  productCount: number
  variantCount: number
  activeMetaAds: number
  activeGoogleAds: number
  activeTikTokAds: number
  estimatedTraffic: number | null
}

export interface TechStackSnapshot {
  apps: string[]
  pixels: string[]
}

export interface AIReadabilitySnapshot {
  productSchemaPresent: boolean
  reviewSchemaPresent: boolean
  orgSchemaPresent: boolean
  crawlableReviews: boolean
  missingSchemaTypes: string[]
}

export interface ProductVariant {
  id: number
  title: string
  price: string
  available: boolean
}

export interface StoreProduct {
  id: number
  title: string
  handle: string
  variants: ProductVariant[]
}

export interface NormalizedStoreData {
  domain: string
  brandName: string | null
  sliders: SliderInputs
  quantitativeMetrics: QuantitativeMetrics
  techStack: TechStackSnapshot
  aiReadability: AIReadabilitySnapshot
  products: StoreProduct[]
}

export interface CQIScore {
  grade: number   // 0–100
  label: string   // “Asset Compounder” etc.
}

export interface ValuationResult {
  annualRevenue: number
  idealValueBear: number
  idealValueBase: number
  idealValueBull: number
  riskDiscountPercent: number
  equityLoss: number
}

/* Module outputs */
export interface ModuleAdSignalOutput {
  passedPixelValue: number
  realUnitProfit: number
  signalDistortionPercent: number
  couponDependencyImpact: number
  topContaminationSources: string[]
  dreamStateDescription: string
  dreamStateDollarImpact: number
}

export interface ModuleStockoutOutput {
  conflictUrls: Array<{ url: string; adNetwork: string; stockoutRatio: number }>
  variantDeficitShare: number
  estimatedMonthlyWaste: number
  dreamStateDescription: string
  dreamStateDollarImpact: number
}

export interface ModuleTechStackOutput {
  detectedPremiumTools: string[]
  estimatedAnnualSaasSpend: number
  toolsUnderutilized: string[]
  leaksExistDespiteTools: boolean
  dreamStateDescription: string
  dreamStateDollarImpact: number
}

export interface ModuleAIVisibilityOutput {
  indexScore: number
  schemaValid: boolean
  crawlableReviews: boolean
  missingSchemaTypes: string[]
  dreamStateDescription: string
  dreamStateDollarImpact: number
}

export interface ModuleValuationOutput {
  annualRevenue: number
  idealValueBase: number
  idealValueBear: number
  idealValueBull: number
  riskDiscountPercent: number
  equityLoss: number
  dreamStateDescription: string
  dreamStateDollarImpact: number
}

export interface CompetitorBenchmark {
  domain: string
  cqiGrade: number
  cqiLabel: string
  evidenceConfidenceScore: number
  dataMode: DataMode
  aiVisibilityIndex: number | null
  activeAdsTotal: number | null
  baseValuationEstimate: number | null
}

export interface ModuleOutputs {
  adSignal: ModuleAdSignalOutput | null
  stockout: ModuleStockoutOutput | null
  techStack: ModuleTechStackOutput | null
  aiVisibility: ModuleAIVisibilityOutput | null
  valuation: ModuleValuationOutput | null
  competitorBenchmark?: CompetitorBenchmark | null
}

export interface EvidenceState {
  shopify: boolean
  ads: boolean
  techStack: boolean
  reviews: boolean
  schema: boolean
}

export interface NormalizedAuditResult {
  store: NormalizedStoreData
  sliders: SliderInputs
  cqi: CQIScore
  valuation: ValuationResult
  modules: ModuleOutputs
  evidenceState: EvidenceState
  evidenceConfidenceScore: number
  dataMode: DataMode
  runId: string
  createdAt: string
}
