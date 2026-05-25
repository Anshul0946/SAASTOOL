import { describe, it, expect } from 'vitest'
import { buildAIVisibilityModule } from '../../../lib/cqi/modules/aiVisibility'
import type { NormalizedStoreData } from '../../../lib/cqi/types'

describe('Module 4: Conversational Engine Invisibility Index - buildAIVisibilityModule', () => {
  it('handles low/no schema and reviews (low indexScore)', () => {
    const normalized = {
      aiReadability: {
        productSchemaPresent: false,
        reviewSchemaPresent: false,
        orgSchemaPresent: false,
        crawlableReviews: false,
        missingSchemaTypes: ['Product', 'Review', 'Organization'],
      },
    } as unknown as NormalizedStoreData

    const output = buildAIVisibilityModule({
      normalized,
      reviews: null,
    })

    expect(output.indexScore).toBe(0)
    expect(output.schemaValid).toBe(false)
    expect(output.crawlableReviews).toBe(false)
    expect(output.missingSchemaTypes).toEqual(['Product', 'Review', 'Organization'])
    expect(output.dreamStateDollarImpact).toBe(100 * 500) // 50000
  })

  it('handles full schema coverage and crawlable review density (high indexScore)', () => {
    const normalized = {
      aiReadability: {
        productSchemaPresent: true,
        reviewSchemaPresent: true,
        orgSchemaPresent: true,
        crawlableReviews: true,
        missingSchemaTypes: [],
      },
    } as unknown as NormalizedStoreData

    const reviews = {
      reviewDensity: 1.0,
      crawlableReviews: true,
    }

    const output = buildAIVisibilityModule({
      normalized,
      reviews,
    })

    // Schema Score = 40 + 20 + 20 = 80
    // Reviews Score = 1.0 * 15 + 5 = 20
    // Total = 100
    expect(output.indexScore).toBe(100)
    expect(output.schemaValid).toBe(true)
    expect(output.crawlableReviews).toBe(true)
    expect(output.dreamStateDollarImpact).toBe(0)
  })

  it('handles partial schema configurations and moderate review metrics (mid indexScore)', () => {
    const normalized = {
      aiReadability: {
        productSchemaPresent: true,
        reviewSchemaPresent: false,
        orgSchemaPresent: false,
        crawlableReviews: false,
        missingSchemaTypes: ['Review', 'Organization'],
      },
    } as unknown as NormalizedStoreData

    const reviews = {
      reviewDensity: 0.5,
      crawlableReviews: false,
    }

    const output = buildAIVisibilityModule({
      normalized,
      reviews,
    })

    // Schema Score = 40 + 0 + 0 = 40
    // Reviews Score = 0.5 * 15 + 0 = 7.5 -> rounded to 8 (so total 47.5 rounded to 48)
    // Wait, 40 + 7.5 = 47.5, Math.round(47.5) = 48
    expect(output.indexScore).toBe(48)
    expect(output.schemaValid).toBe(false)
    expect(output.crawlableReviews).toBe(false)
    expect(output.dreamStateDollarImpact).toBe((100 - 48) * 500) // 26000
  })
})
