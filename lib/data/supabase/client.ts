import { createClient } from '@supabase/supabase-js'
import type {
  NormalizedAuditResult,
  SliderInputs,
  NormalizedStoreData,
  DataMode,
  ModuleAdSignalOutput,
  ModuleStockoutOutput,
  ModuleTechStackOutput,
  ModuleAIVisibilityOutput,
  ModuleValuationOutput,
  CompetitorBenchmark,
} from '../../cqi/types'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = supabaseUrl && supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false },
    })
  : null

interface AuditRow {
  shopify_url: string
  created_at?: string | null
  run_id?: string | null
  user_spend_tier: number
  user_spend_exact?: number | null
  user_aov: number
  user_return_rate: number
  user_discount_frequency: number
  vertical_selected?: string | null
  vertical_refined?: string | null
  cqi_master_grade: number
  cqi_label?: string | null
  evidence_confidence_score?: number | null
  data_mode?: string | null
  inferred_annual_revenue?: number | null
  ideal_value_base?: number | null
  ideal_value_bear?: number | null
  ideal_value_bull?: number | null
  risk_discount_percent?: number | null
  equity_loss?: number | null
  module_ad_signal?: unknown
  module_stockout?: unknown
  module_tech_stack?: unknown
  module_ai_visibility?: unknown
  module_valuation?: unknown
  competitor_benchmark?: unknown
  cache_expires_at?: string | null
}

// In-memory fallback cache for development
const localCache = new Map<string, NormalizedAuditResult>()

export async function getAuditFromCache(domain: string): Promise<NormalizedAuditResult | null> {
  if (!supabase) {
    console.warn('[Supabase Client] Not initialized. Reading from memory cache.')
    const cached = localCache.get(domain)
    if (cached) {
      // Check expiration
      if (new Date(cached.createdAt).getTime() + 24 * 60 * 60 * 1000 > Date.now()) {
        return cached
      }
      localCache.delete(domain)
    }
    return null
  }

  try {
    const { data, error } = await supabase
      .from('cqi_diagnostic_audits')
      .select('*')
      .eq('shopify_url', domain)
      .maybeSingle()

    if (error) {
      console.error('[Supabase Client] Error reading from cache:', error)
      return null
    }

    if (!data) return null

    const row = data as AuditRow

    // Check expiration
    if (row.cache_expires_at && new Date(row.cache_expires_at).getTime() < Date.now()) {
      console.log('[Supabase Client] Cache expired for:', domain)
      return null
    }

    return mapRowToNormalizedResult(row)
  } catch (err) {
    console.error('[Supabase Client] Reading from cache failed:', err)
    return null
  }
}

export async function saveAuditResult(
  domain: string,
  result: NormalizedAuditResult
): Promise<void> {
  if (!supabase) {
    console.warn('[Supabase Client] Not initialized. Saving to memory cache.')
    localCache.set(domain, result)
    return
  }

  try {
    const row = mapResultToRow(domain, result)
    const { error } = await supabase.from('cqi_diagnostic_audits').upsert(row)
    if (error) {
      console.error('[Supabase Client] Error writing to cache:', error)
    }
  } catch (err) {
    console.error('[Supabase Client] Writing to cache failed:', err)
  }
}

function mapRowToNormalizedResult(row: AuditRow): NormalizedAuditResult {
  const sliders: SliderInputs = {
    spend: Number(row.user_spend_tier),
    spendExact: row.user_spend_exact ? Number(row.user_spend_exact) : undefined,
    aov: Number(row.user_aov),
    returnRate: Number(row.user_return_rate),
    promoFrequency: Number(row.user_discount_frequency),
    vertical: row.vertical_selected || 'Apparel',
  }

  const store: NormalizedStoreData = {
    domain: row.shopify_url,
    brandName: row.shopify_url.split('.')[0].toUpperCase(),
    sliders,
    quantitativeMetrics: {
      productCount: 0,
      variantCount: 0,
      activeMetaAds: 0,
      activeGoogleAds: 0,
      activeTikTokAds: 0,
      estimatedTraffic: null,
    },
    techStack: {
      apps: [],
      pixels: [],
    },
    aiReadability: {
      productSchemaPresent: false,
      reviewSchemaPresent: false,
      orgSchemaPresent: false,
      crawlableReviews: false,
      missingSchemaTypes: [],
    },
    products: [],
  }

  return {
    store,
    sliders,
    cqi: {
      grade: Number(row.cqi_master_grade),
      label: row.cqi_label || '',
    },
    valuation: {
      annualRevenue: Number(row.inferred_annual_revenue),
      idealValueBear: Number(row.ideal_value_bear),
      idealValueBase: Number(row.ideal_value_base),
      idealValueBull: Number(row.ideal_value_bull),
      riskDiscountPercent: Number(row.risk_discount_percent),
      equityLoss: Number(row.equity_loss),
    },
    modules: {
      adSignal: row.module_ad_signal as ModuleAdSignalOutput | null,
      stockout: row.module_stockout as ModuleStockoutOutput | null,
      techStack: row.module_tech_stack as ModuleTechStackOutput | null,
      aiVisibility: row.module_ai_visibility as ModuleAIVisibilityOutput | null,
      valuation: row.module_valuation as ModuleValuationOutput | null,
      competitorBenchmark: row.competitor_benchmark as CompetitorBenchmark | null,
    },
    evidenceState: {
      shopify: true,
      ads: false,
      techStack: false,
      reviews: false,
      schema: false,
    },
    evidenceConfidenceScore: Number(row.evidence_confidence_score),
    dataMode: (row.data_mode as DataMode) || 'partial',
    runId: row.run_id || '',
    createdAt: row.created_at || new Date().toISOString(),
  }
}

function mapResultToRow(domain: string, result: NormalizedAuditResult): AuditRow {
  const cacheExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours

  return {
    shopify_url: domain,
    run_id: result.runId,
    created_at: result.createdAt,
    user_spend_tier: result.sliders.spend,
    user_spend_exact: result.sliders.spendExact || null,
    user_aov: result.sliders.aov,
    user_return_rate: result.sliders.returnRate,
    user_discount_frequency: result.sliders.promoFrequency,
    vertical_selected: result.sliders.vertical,
    vertical_refined: result.store.sliders.vertical,
    cqi_master_grade: result.cqi.grade,
    cqi_label: result.cqi.label,
    evidence_confidence_score: result.evidenceConfidenceScore,
    data_mode: result.dataMode,
    inferred_annual_revenue: result.valuation.annualRevenue,
    ideal_value_base: result.valuation.idealValueBase,
    ideal_value_bear: result.valuation.idealValueBear,
    ideal_value_bull: result.valuation.idealValueBull,
    risk_discount_percent: result.valuation.riskDiscountPercent,
    equity_loss: result.valuation.equityLoss,
    module_ad_signal: result.modules.adSignal,
    module_stockout: result.modules.stockout,
    module_tech_stack: result.modules.techStack,
    module_ai_visibility: result.modules.aiVisibility,
    module_valuation: result.modules.valuation,
    competitor_benchmark: result.modules.competitorBenchmark || null,
    cache_expires_at: cacheExpiresAt,
  }
}
