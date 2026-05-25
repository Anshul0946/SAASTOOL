import OpenAI from 'openai'

// Helper function to return simulated normalized JSON when API key is missing
function getMockNormalizedData(userContent: string): string {
  try {
    const input = JSON.parse(userContent)
    const domain = input.shopifyData?.domain || input.sliders?.domain || 'unknown-brand.com'
    const sliders = input.sliders || {
      spend: 50000,
      aov: 80,
      returnRate: 0.15,
      promoFrequency: 0.5,
      vertical: 'Apparel',
    }

    const mockResult = {
      domain,
      brandName: domain.split('.')[0].toUpperCase(),
      sliders,
      quantitativeMetrics: {
        productCount: input.shopifyData?.products?.length || 12,
        variantCount: input.shopifyData?.products?.reduce((acc: number, p: { variants?: unknown[] }) => acc + (p.variants?.length || 1), 0) || 36,
        activeMetaAds: 0,
        activeGoogleAds: 0,
        activeTikTokAds: 0,
        estimatedTraffic: 45000,
      },
      techStack: {
        apps: input.shopifyData?.apps || ['Klaviyo', 'Loox', 'Shopify Flow'],
        pixels: input.shopifyData?.pixels || ['Facebook Pixel', 'Google Analytics'],
      },
      aiReadability: {
        productSchemaPresent: true,
        reviewSchemaPresent: true,
        orgSchemaPresent: false,
        crawlableReviews: true,
        missingSchemaTypes: ['Organization'],
      },
    }

    return JSON.stringify(mockResult)
  } catch {
    return '{}'
  }
}

export async function callAIModel(
  systemPrompt: string,
  userContent: string,
  maxTokens = 2048
): Promise<string> {
  const baseURL = process.env.AI_MODEL_BASE_URL || 'https://integrate.api.nvidia.com/v1'
  const apiKey = process.env.AI_MODEL_API_KEY
  const modelId = process.env.AI_MODEL_ID || 'meta/llama-3.1-8b-instruct'

  if (!apiKey) {
    console.warn('[AI NIM Client] AI_MODEL_API_KEY is not configured. Returning simulated mock data.')
    return getMockNormalizedData(userContent)
  }

  const openai = new OpenAI({
    baseURL,
    apiKey,
  })

  try {
    const completion = await openai.chat.completions.create({
      model: modelId,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      response_format: { type: 'json_object' },
      max_tokens: maxTokens,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('AI model returned empty content')
    }

    return content
  } catch (err) {
    console.error('[AI NIM Client] Error calling NIM endpoint, falling back to mock data', err)
    return getMockNormalizedData(userContent)
  }
}
