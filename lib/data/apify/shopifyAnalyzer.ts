import { runApifyActor } from './client'

export interface ShopifyScrapedProduct {
  id: number
  title: string
  handle: string
  variants: Array<{
    id: number
    title: string
    price: string
    available: boolean
    sku?: string
  }>
}

export interface ShopifyScrapedData {
  isShopify: boolean
  domain: string
  name?: string
  apps: string[]
  pixels: string[]
  products: ShopifyScrapedProduct[]
}

export async function getShopifyStoreData(domain: string): Promise<ShopifyScrapedData | null> {
  const actorId = 'solidcode/shopify-scraper' // default/placeholder actor for shopify storefront scraper
  const input = {
    url: `https://${domain}`,
    maxProducts: 50,
  }

  const results = await runApifyActor<typeof input, ShopifyScrapedData>({
    actorId,
    input,
    timeoutMs: 60000,
  })

  if (!results || results.length === 0) {
    return null
  }

  return results[0]
}
