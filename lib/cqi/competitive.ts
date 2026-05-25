import { SliderInputs, CategoryMacroBenchmarks, CompetitorBenchmark } from './types'
import { getShopifyStoreData, getMetaAds, getGoogleAds, getTikTokAds } from '@/lib/data'
import { computeCQIScore } from './scoring'
import { buildAdSignalModule } from './modules/adSignal'
import { computeAnnualRevenue, computeValuationBand } from './financial'

export async function runCompetitorBenchmark(
  competitorDomain: string,
  sliders: SliderInputs,
  macro: CategoryMacroBenchmarks
): Promise<CompetitorBenchmark | null> {
  try {
    const cleanDomain = competitorDomain.trim().toLowerCase()
    
    // Fetch Shopify storefront data. Return null if competitor is not on Shopify.
    const shopifyRaw = await getShopifyStoreData(cleanDomain)
    if (!shopifyRaw || !shopifyRaw.isShopify) {
      console.log(`[Competitor Benchmark] Competitor ${cleanDomain} is not a valid Shopify store. Skipping.`)
      return null
    }

    const brandName = shopifyRaw.name || cleanDomain.split('.')[0].toUpperCase()

    // Fetch ad metrics in parallel
    const [metaAds, googleAds, tiktokAds] = await Promise.all([
      getMetaAds(brandName, cleanDomain),
      getGoogleAds(brandName, cleanDomain),
      getTikTokAds(brandName, cleanDomain),
    ])

    const activeAdsTotal = metaAds.length + googleAds.length + tiktokAds.length

    // Construct lightweight store data object
    const competitorSliders: SliderInputs = {
      spend: sliders.spend,
      spendExact: sliders.spendExact,
      aov: sliders.aov,
      returnRate: sliders.returnRate,
      promoFrequency: sliders.promoFrequency,
      vertical: sliders.vertical,
    }

    const competitorStoreData = {
      domain: cleanDomain,
      brandName,
      sliders: competitorSliders,
      quantitativeMetrics: {
        productCount: shopifyRaw.products?.length || 0,
        variantCount: shopifyRaw.products?.reduce((acc, p) => acc + (p.variants?.length || 0), 0) || 0,
        activeMetaAds: metaAds.length,
        activeGoogleAds: googleAds.length,
        activeTikTokAds: tiktokAds.length,
        estimatedTraffic: null,
      },
      techStack: {
        apps: shopifyRaw.apps || [],
        pixels: shopifyRaw.pixels || [],
      },
      aiReadability: {
        productSchemaPresent: false,
        reviewSchemaPresent: false,
        orgSchemaPresent: false,
        crawlableReviews: false,
        missingSchemaTypes: ['Product', 'Review', 'Organization'],
      },
      products: shopifyRaw.products?.map((p) => ({
        id: p.id,
        title: p.title,
        handle: p.handle,
        variants: p.variants?.map((v) => ({
          id: v.id,
          title: v.title,
          price: v.price,
          available: v.available,
        })) || [],
      })) || [],
    }

    // Build ad signal module to allow computeCQIScore to run
    const adSignal = buildAdSignalModule(competitorStoreData)
    
    const modules = {
      adSignal,
      stockout: null,
      techStack: null,
      aiVisibility: null,
      valuation: null,
    }

    // Compute CQI
    const cqiScore = computeCQIScore(competitorStoreData, modules)

    // Compute Base Valuation Estimate using primary sliders and macro
    const annualRevenue = computeAnnualRevenue(competitorSliders, macro)
    const valuationBand = computeValuationBand(annualRevenue, macro)
    const baseValuationEstimate = valuationBand.base

    return {
      domain: cleanDomain,
      cqiGrade: cqiScore.grade,
      cqiLabel: cqiScore.label,
      evidenceConfidenceScore: 40,
      dataMode: 'partial',
      aiVisibilityIndex: null, // skipped for competitor in v1
      activeAdsTotal,
      baseValuationEstimate,
    }
  } catch (err) {
    console.error(`[Competitor Benchmark] Failed to execute benchmark for domain: ${competitorDomain}`, err)
    return null
  }
}
