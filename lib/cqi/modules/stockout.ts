import { NormalizedStoreData, ModuleStockoutOutput, StoreProduct } from '../types'
import type { MetaAdRaw } from '@/lib/data/apify/metaAds'
import type { GoogleAdRaw } from '@/lib/data/apify/googleAds'
import type { TikTokAdRaw } from '@/lib/data/apify/tiktokAds'

type InternalAd = {
  url: string
  adNetwork: 'meta' | 'google' | 'tiktok'
}

function getPathName(url: string): string {
  try {
    const cleanUrl = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`
    const parsed = new URL(cleanUrl)
    return parsed.pathname
  } catch {
    // If it's a relative path, extract pathname by stripping query strings
    return url.split('?')[0].split('#')[0]
  }
}

function mapUrlToProducts(url: string, products: StoreProduct[]): StoreProduct[] {
  const path = getPathName(url)
  if (!path) return []

  // Check product page: /products/{handle}
  const productMatch = path.match(/\/products\/([a-zA-Z0-9-_]+)/)
  if (productMatch) {
    const handle = productMatch[1]
    const p = products.find((prod) => prod.handle === handle)
    return p ? [p] : []
  }

  // Check collection page: /collections/{slug}
  const collectionMatch = path.match(/\/collections\/([a-zA-Z0-9-_]+)/)
  if (collectionMatch) {
    // For collections in v1, map to all products as fallback
    return products
  }

  return []
}

export function buildStockoutModule(args: {
  normalized: NormalizedStoreData
  metaAds: MetaAdRaw[]
  googleAds: GoogleAdRaw[]
  tiktokAds: TikTokAdRaw[]
}): ModuleStockoutOutput {
  const { normalized, metaAds, googleAds, tiktokAds } = args
  const products = normalized.products || []
  const spend = normalized.sliders.spend

  // 1. Normalize ads
  const ads: InternalAd[] = []
  
  metaAds.forEach((ad) => {
    if (ad.destinationUrl) {
      ads.push({ url: ad.destinationUrl, adNetwork: 'meta' })
    }
  })

  googleAds.forEach((ad) => {
    if (ad.destinationUrl) {
      ads.push({ url: ad.destinationUrl, adNetwork: 'google' })
    }
  })

  tiktokAds.forEach((ad) => {
    if (ad.destinationUrl) {
      ads.push({ url: ad.destinationUrl, adNetwork: 'tiktok' })
    }
  })

  const collected: Array<{
    url: string
    adNetwork: string
    stockoutRatio: number
    variantsCount: number
    oosVariantsCount: number
  }> = []

  // Track variants across all mapped ad URLs for overall deficit share
  let totalVariantsChecked = 0
  let totalOosVariantsChecked = 0

  // 2. Map and compute stockout ratio per landing URL
  ads.forEach((ad) => {
    const mapped = mapUrlToProducts(ad.url, products)
    if (mapped.length === 0) return

    // Gather all variants
    let totalVariants = 0
    let outOfStockVariants = 0

    mapped.forEach((p) => {
      const variants = p.variants || []
      variants.forEach((v) => {
        totalVariants++
        if (!v.available) {
          outOfStockVariants++
        }
      })
    })

    if (totalVariants > 0) {
      const stockoutRatio = outOfStockVariants / totalVariants
      collected.push({
        url: ad.url,
        adNetwork: ad.adNetwork,
        stockoutRatio,
        variantsCount: totalVariants,
        oosVariantsCount: outOfStockVariants,
      })

      totalVariantsChecked += totalVariants
      totalOosVariantsChecked += outOfStockVariants
    }
  })

  // 3. Identify conflict URLs (stockoutRatio > 0.4)
  const conflictUrls = collected
    .filter((x) => x.stockoutRatio > 0.4)
    .map((x) => ({
      url: x.url,
      adNetwork: x.adNetwork,
      stockoutRatio: x.stockoutRatio,
    }))

  // 4. Calculate wasted share (average conflict ratio)
  const conflictRatios = conflictUrls.map((c) => c.stockoutRatio)
  const wastedShare = conflictRatios.length === 0
    ? 0
    : conflictRatios.reduce((sum, r) => sum + r, 0) / conflictRatios.length

  const estimatedMonthlyWaste = wastedShare * spend

  // 5. Calculate overall variant deficit share
  const variantDeficitShare = totalVariantsChecked === 0
    ? 0
    : totalOosVariantsChecked / totalVariantsChecked

  // 6. Return output
  const dreamStateDescription =
    'Every dollar of ad spend routes to products with healthy inventory coverage and no structural stockouts on best-sellers.'

  const dreamStateDollarImpact = estimatedMonthlyWaste // Equate in v1

  return {
    conflictUrls,
    variantDeficitShare,
    estimatedMonthlyWaste,
    dreamStateDescription,
    dreamStateDollarImpact,
  }
}
