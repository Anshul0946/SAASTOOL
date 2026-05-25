import { NextRequest, NextResponse } from 'next/server'
import { normalizeDomain, isValidDomain } from '@/lib/utils/validation'

export const dynamic = 'force-dynamic'
import {
  getShopifyStoreData,
  getMetaAds,
  getGoogleAds,
  getTikTokAds,
  getReviewSentiment,
  getCategoryBenchmarks,
  getBrandPRContext,
  callAIModel,
  getAuditFromCache,
  saveAuditResult,
} from '@/lib/data'
import { computeCQIScore } from '@/lib/cqi/scoring'
import { buildAdSignalModule } from '@/lib/cqi/modules/adSignal'
import { buildStockoutModule } from '@/lib/cqi/modules/stockout'
import { buildTechStackModule } from '@/lib/cqi/modules/techStack'
import { buildAIVisibilityModule } from '@/lib/cqi/modules/aiVisibility'
import { buildValuationModule } from '@/lib/cqi/modules/valuation'
import { runCompetitorBenchmark } from '@/lib/cqi/competitive'
import type { NormalizedAuditResult, NormalizedStoreData, SliderInputs, ModuleOutputs, CategoryMacroBenchmarks } from '@/lib/cqi/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { domain, spend, spendExact, aov, returnRate, promoFrequency, vertical, competitorDomain } = body

    // 1. Basic validation
    const normalized = normalizeDomain(domain)
    if (!normalized || !isValidDomain(normalized)) {
      return NextResponse.json({ error: 'Invalid domain format.' }, { status: 400 })
    }

    if (
      typeof spend !== 'number' ||
      spend < 0 ||
      typeof aov !== 'number' ||
      aov < 0 ||
      typeof returnRate !== 'number' ||
      returnRate < 0 ||
      returnRate > 1 ||
      typeof promoFrequency !== 'number' ||
      promoFrequency < 0 ||
      promoFrequency > 1 ||
      !vertical
    ) {
      return NextResponse.json({ error: 'Invalid slider or parameter configurations.' }, { status: 400 })
    }

    const sliders: SliderInputs = {
      spend,
      spendExact,
      aov,
      returnRate,
      promoFrequency,
      vertical,
    }

    // 2. Cache check
    const cachedResult = await getAuditFromCache(normalized)
    if (cachedResult) {
      console.log(`[API Audit] Cache hit for domain: ${normalized}`)
      return NextResponse.json(cachedResult)
    }

    // 3. Parallelized crawler data fetch (Shopify + Meta + Google + TikTok Ads + Reviews + Category Benchmarks + Brand PR)
    const brandName = normalized.split('.')[0]
    const [shopifyRawData, metaAdsRaw, googleAdsRaw, tiktokAdsRaw, reviewsRaw, categoryBenchmarks, _brandPRContext] = await Promise.all([
      getShopifyStoreData(normalized),
      getMetaAds(brandName, normalized),
      getGoogleAds(brandName, normalized),
      getTikTokAds(brandName, normalized),
      getReviewSentiment(normalized),
      getCategoryBenchmarks(sliders.vertical),
      getBrandPRContext(normalized),
    ])

    // 4. NIM AI Normalizer
    const systemPrompt = `You are a data normalizer for the Customer Quality Index (CQI) micro-SaaS.
Analyze the provided Shopify storefront scraped data and slider inputs, and return a strict JSON object that conforms to the following TypeScript structure:
{
  "domain": string,
  "brandName": string | null,
  "sliders": {
    "spend": number,
    "spendExact": number (optional),
    "aov": number,
    "returnRate": number,
    "promoFrequency": number,
    "vertical": string
  },
  "quantitativeMetrics": {
    "productCount": number,
    "variantCount": number,
    "activeMetaAds": number,
    "activeGoogleAds": number,
    "activeTikTokAds": number,
    "estimatedTraffic": number | null
  },
  "techStack": {
    "apps": string[],
    "pixels": string[]
  },
  "aiReadability": {
    "productSchemaPresent": boolean,
    "reviewSchemaPresent": boolean,
    "orgSchemaPresent": boolean,
    "crawlableReviews": boolean,
    "missingSchemaTypes": string[]
  }
}
Return only valid JSON. Do not include any explanation or markdown formatting outside the JSON block.`

    const userPayload = JSON.stringify({
      shopifyData: shopifyRawData,
      sliders,
    })

    const normalizedJsonStr = await callAIModel(systemPrompt, userPayload)
    let storeData: NormalizedStoreData
    try {
      storeData = JSON.parse(normalizedJsonStr) as NormalizedStoreData
      // Override quantitative metrics from verified sources
      storeData.quantitativeMetrics.activeMetaAds = metaAdsRaw.length
      storeData.quantitativeMetrics.activeGoogleAds = googleAdsRaw.length
      storeData.quantitativeMetrics.activeTikTokAds = tiktokAdsRaw.length
      
      // Inject products list from raw scraper into normalized model
      storeData.products = shopifyRawData?.products?.map((p) => ({
        id: p.id,
        title: p.title,
        handle: p.handle,
        variants: p.variants?.map((v) => ({
          id: v.id,
          title: v.title,
          price: v.price,
          available: v.available,
        })) || [],
      })) || []

      // Merge raw tech stack details if the LLM output is empty or missing
      if (!storeData.techStack) {
        storeData.techStack = { apps: [], pixels: [] }
      }
      if (!storeData.techStack.apps || storeData.techStack.apps.length === 0) {
        storeData.techStack.apps = shopifyRawData?.apps || []
      }
      if (!storeData.techStack.pixels || storeData.techStack.pixels.length === 0) {
        storeData.techStack.pixels = shopifyRawData?.pixels || []
      }
    } catch (err) {
      console.error('[API Audit] Failed to parse AI normalizer response, constructing fallback structure.', err)
      storeData = {
        domain: normalized,
        brandName: normalized.split('.')[0].toUpperCase(),
        sliders,
        quantitativeMetrics: {
          productCount: shopifyRawData?.products?.length || 0,
          variantCount: shopifyRawData?.products?.reduce((acc, p) => acc + (p.variants?.length || 0), 0) || 0,
          activeMetaAds: metaAdsRaw.length,
          activeGoogleAds: googleAdsRaw.length,
          activeTikTokAds: tiktokAdsRaw.length,
          estimatedTraffic: null,
        },
        techStack: {
          apps: shopifyRawData?.apps || [],
          pixels: shopifyRawData?.pixels || [],
        },
        aiReadability: {
          productSchemaPresent: true,
          reviewSchemaPresent: false,
          orgSchemaPresent: false,
          crawlableReviews: false,
          missingSchemaTypes: ['Organization', 'Review'],
        },
        products: shopifyRawData?.products?.map((p) => ({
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
    }

    // 5. Module computations
    const adSignal = buildAdSignalModule(storeData)
    const stockout = buildStockoutModule({
      normalized: storeData,
      metaAds: metaAdsRaw,
      googleAds: googleAdsRaw,
      tiktokAds: tiktokAdsRaw,
    })
    const techStack = buildTechStackModule({
      normalized: storeData,
      adSignal,
      stockout,
    })
    const aiVisibility = buildAIVisibilityModule({
      normalized: storeData,
      reviews: reviewsRaw
        ? {
            reviewDensity: reviewsRaw.reviewDensityNumeric,
            crawlableReviews: reviewsRaw.crawlableReviews,
          }
        : null,
    })

    const macro: CategoryMacroBenchmarks = categoryBenchmarks || {
      cpc: 1.50,
      conversionRate: 0.02,
      bearMultiple: 1.5,
      baseMultiple: 2.5,
      bullMultiple: 3.5,
      requiredMargin: 0.60,
    }

    const { valuation, moduleOutput: valuationModule } = buildValuationModule({
      sliders: storeData.sliders,
      macro,
      modules: {
        adSignal,
        stockout,
        aiVisibility,
      },
    })

    let competitorBenchmark = null
    if (typeof competitorDomain === 'string' && competitorDomain.trim()) {
      const cleanCompetitor = normalizeDomain(competitorDomain)
      if (cleanCompetitor && isValidDomain(cleanCompetitor)) {
        try {
          competitorBenchmark = await runCompetitorBenchmark(cleanCompetitor, sliders, macro)
        } catch (compErr) {
          console.error('[API Audit] Competitor benchmark execution failed:', compErr)
        }
      }
    }

    const modules: ModuleOutputs = {
      adSignal,
      stockout,
      techStack,
      aiVisibility,
      valuation: valuationModule,
      competitorBenchmark,
    }

    // 6. CQI scoring computation
    const cqiScore = computeCQIScore(storeData, modules)

    const evidenceState = {
      shopify: shopifyRawData !== null,
      ads: metaAdsRaw.length > 0 || googleAdsRaw.length > 0 || tiktokAdsRaw.length > 0,
      techStack: (storeData.techStack?.apps?.length || 0) > 0,
      reviews: !!reviewsRaw,
      schema: !!storeData.aiReadability,
    }

    // 7. Compose output
    const runId = `run_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    const auditResult: NormalizedAuditResult = {
      store: storeData,
      sliders,
      cqi: cqiScore,
      valuation,
      modules,
      evidenceState,
      evidenceConfidenceScore: 40,
      dataMode: 'partial',
      runId,
      createdAt: new Date().toISOString(),
    }

    // 8. Cache result
    await saveAuditResult(normalized, auditResult)

    return NextResponse.json(auditResult)
  } catch (err) {
    console.error('[API Audit] Server error:', err)
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
  }
}
