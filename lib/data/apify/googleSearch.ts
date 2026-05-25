import { CategoryMacroBenchmarks } from '../../cqi/types'

export async function getCategoryBenchmarks(vertical: string): Promise<CategoryMacroBenchmarks> {
  const map: Record<string, CategoryMacroBenchmarks> = {
    'apparel': { cpc: 1.25, conversionRate: 0.022, bearMultiple: 1.2, baseMultiple: 2.0, bullMultiple: 3.2, requiredMargin: 0.60 },
    'beauty': { cpc: 2.00, conversionRate: 0.03, bearMultiple: 1.8, baseMultiple: 3.0, bullMultiple: 4.5, requiredMargin: 0.70 },
    'cpg': { cpc: 1.50, conversionRate: 0.025, bearMultiple: 1.5, baseMultiple: 2.5, bullMultiple: 3.8, requiredMargin: 0.55 },
    'supplements': { cpc: 2.50, conversionRate: 0.028, bearMultiple: 1.6, baseMultiple: 2.8, bullMultiple: 4.0, requiredMargin: 0.65 },
    'digital products': { cpc: 0.75, conversionRate: 0.015, bearMultiple: 2.0, baseMultiple: 3.5, bullMultiple: 5.0, requiredMargin: 0.85 },
  }

  const normalized = vertical.toLowerCase()
  return map[normalized] || { cpc: 1.50, conversionRate: 0.02, bearMultiple: 1.5, baseMultiple: 2.5, bullMultiple: 3.5, requiredMargin: 0.60 }
}

export async function getBrandPRContext(_domain: string): Promise<Record<string, unknown> | null> {
  // Brand PR context details placeholder
  return null
}
