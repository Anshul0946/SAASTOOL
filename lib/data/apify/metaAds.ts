import { runApifyActor } from './client'

export interface MetaAdRaw {
  id: string
  creativeType: 'image' | 'video' | 'carousel' | string
  destinationUrl: string | null
  primaryText?: string
  headline?: string
  startedAt?: string
}

export async function getMetaAds(
  brandName: string,
  domain: string
): Promise<MetaAdRaw[]> {
  const actorId = 'apify/meta-ads-scraper' // default/placeholder actor for Meta Ads Library Scraper
  const input = {
    searchTerms: brandName,
    domain: domain,
    maxItems: 10,
  }

  try {
    const result = await runApifyActor<typeof input, MetaAdRaw>({
      actorId,
      input,
      timeoutMs: 60000,
    })

    if (!result) return []

    // Enforce second safety slice of max 10 ads as required by Rule 3
    return result.slice(0, 10)
  } catch (err) {
    console.error('[Meta Ads Data] Error fetching meta ads, falling back to empty list:', err)
    return []
  }
}
