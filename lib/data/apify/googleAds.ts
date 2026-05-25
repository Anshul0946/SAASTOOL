import { runApifyActor } from './client'

export interface GoogleAdRaw {
  id: string
  destinationUrl: string | null
  headline?: string
  adType?: string
}

export async function getGoogleAds(
  brandName: string,
  domain: string
): Promise<GoogleAdRaw[]> {
  const actorId = 'apify/google-ads-scraper' // default/placeholder actor for Google Ads Library Scraper
  const input = {
    searchTerms: brandName,
    domain: domain,
    maxItems: 10,
  }

  try {
    const result = await runApifyActor<typeof input, GoogleAdRaw>({
      actorId,
      input,
      timeoutMs: 60000,
    })

    if (!result) return []

    // Enforce Rule 3 slice
    return result.slice(0, 10)
  } catch (err) {
    console.error('[Google Ads Data] Error fetching Google ads, falling back to empty list:', err)
    return []
  }
}
