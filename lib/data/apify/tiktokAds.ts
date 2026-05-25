import { runApifyActor } from './client'

export interface TikTokAdRaw {
  id: string
  destinationUrl: string | null
  caption?: string
  adNetwork?: string
}

export async function getTikTokAds(
  brandName: string,
  domain: string
): Promise<TikTokAdRaw[]> {
  const actorId = 'apify/tiktok-ads-scraper' // default/placeholder actor for TikTok Ads Library Scraper
  const input = {
    searchTerms: brandName,
    domain: domain,
    maxItems: 10,
  }

  try {
    const result = await runApifyActor<typeof input, TikTokAdRaw>({
      actorId,
      input,
      timeoutMs: 60000,
    })

    if (!result) return []

    // Enforce Rule 3 slice
    return result.slice(0, 10)
  } catch (err) {
    console.error('[TikTok Ads Data] Error fetching TikTok ads, falling back to empty list:', err)
    return []
  }
}
