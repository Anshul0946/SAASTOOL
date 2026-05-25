import {
  NormalizedStoreData,
  ModuleAIVisibilityOutput,
} from '../types'

export interface ReviewsRaw {
  reviewDensity: number      // 0–1
  crawlableReviews: boolean
}

export function buildAIVisibilityModule(args: {
  normalized: NormalizedStoreData
  reviews: ReviewsRaw | null
}): ModuleAIVisibilityOutput {
  const ai = args.normalized.aiReadability || {
    productSchemaPresent: false,
    reviewSchemaPresent: false,
    orgSchemaPresent: false,
    crawlableReviews: false,
    missingSchemaTypes: [],
  }

  // 1. Schema coverage (up to 80 points)
  let schemaScore = 0
  if (ai.productSchemaPresent) schemaScore += 40
  if (ai.reviewSchemaPresent) schemaScore += 20
  if (ai.orgSchemaPresent) schemaScore += 20
  schemaScore = Math.max(0, Math.min(80, schemaScore))

  // 2. Review presence & crawlability (up to 20 points)
  const reviewDensity = args.reviews?.reviewDensity ?? 0
  const crawlableReviews = args.reviews?.crawlableReviews ?? false

  let reviewsScore = reviewDensity * 15
  if (crawlableReviews) {
    reviewsScore += 5
  }
  reviewsScore = Math.max(0, Math.min(20, reviewsScore))

  // 3. Final composite score
  const indexScore = Math.round(schemaScore + reviewsScore)

  // 4. Schema validity: key types present
  const schemaValid = ai.productSchemaPresent && ai.orgSchemaPresent

  // 5. Dream State Description
  const dreamStateDescription =
    'Your brand is fully legible to AI search engines: product, organization, and review schema are all present, clean, and updated, and a dense layer of crawlable reviews supports trust signals.'

  // 6. Dream State Dollar Impact (Heuristic: $500 per index point gap)
  const indexGap = Math.max(0, 100 - indexScore)
  const dreamStateDollarImpact = indexGap * 500

  return {
    indexScore,
    schemaValid,
    crawlableReviews,
    missingSchemaTypes: ai.missingSchemaTypes || [],
    dreamStateDescription,
    dreamStateDollarImpact,
  }
}
