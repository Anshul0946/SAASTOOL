import { describe, it, expect } from 'vitest'
import { computeSimpleCQI } from '../../lib/cqi/scoring'

describe('CQI Scoring Logic - computeSimpleCQI', () => {
  it('calculates baseline score when leaks are low', () => {
    const score = computeSimpleCQI({
      spend: 25000,
      aov: 90,
      returnRate: 0.05,
      promoFrequency: 0.1, // low promo
      vertical: 'Apparel',
    })

    expect(score.grade).toBeGreaterThanOrEqual(70)
    expect(score.grade).toBeLessThanOrEqual(100)
    expect(typeof score.label).toBe('string')
    expect(score.label).toBe('Efficiency Opportunity')
  })

  it('penalizes high promo and return rates', () => {
    const lowLeak = computeSimpleCQI({
      spend: 10000,
      aov: 80,
      returnRate: 0.05,
      promoFrequency: 0.1,
      vertical: 'Apparel',
    })

    const highLeak = computeSimpleCQI({
      spend: 10000,
      aov: 80,
      returnRate: 0.5,
      promoFrequency: 0.9,
      vertical: 'Apparel',
    })

    expect(highLeak.grade).toBeLessThan(lowLeak.grade)
    expect(highLeak.grade).toBeLessThan(60)
  })

  it('correctly clamps scores within [0, 100]', () => {
    const perfectScore = computeSimpleCQI({
      spend: 10000,
      aov: 80,
      returnRate: 0.0,
      promoFrequency: 0.0,
      vertical: 'Apparel',
    })
    expect(perfectScore.grade).toBeLessThanOrEqual(100)

    const terribleScore = computeSimpleCQI({
      spend: 10000,
      aov: 80,
      returnRate: 0.6,
      promoFrequency: 1.0,
      vertical: 'Apparel',
    })
    expect(terribleScore.grade).toBeGreaterThanOrEqual(0)
  })
})
