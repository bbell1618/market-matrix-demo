import { expect, it } from 'vitest'
import { example, evaluate, markets, sample, submission } from './rules'

it('replays seeded risks', () => {
  expect(sample(42)).toEqual(sample(42))
  expect(sample(42)).not.toEqual(sample(43))
})
it('matches the example and returns all reasons on failures', () => {
  const results = markets.map((m) => evaluate(example, m))
  expect(results.filter((r) => r.eligible).map((r) => r.market.id)).toEqual(['M01', 'M03', 'M05'])
  expect(results[5].checks.map((c) => c.pass)).toEqual([false, false, true, true, true, true])
  expect(results[3].checks.map((c) => c.pass)).toEqual([true, true, true, false, true, false])
})
it('includes exact thresholds and rejects each violation independently', () => {
  const m = markets[0]
  const edge = { ...example, units: 5, miles: 500, years: 3, losses: 2 }
  expect(evaluate(edge, m).eligible).toBe(true)
  expect(evaluate({ ...edge, units: 25 }, m).eligible).toBe(true)
  for (const change of [
    { units: 4 },
    { units: 26 },
    { years: 2 },
    { losses: 3 },
    { miles: 501 },
    { state: 'TX' },
    { cargo: 'Equipment' },
  ]) {
    const result = evaluate({ ...edge, ...change }, m)
    expect(result.eligible).toBe(false)
    expect(result.checks.filter((c) => !c.pass)).toHaveLength(1)
  }
})
it('builds deterministic JSON for valid targets and permits untargeted drafts', () => {
  const payload = submission(example, 'M03').ACORD.InsuranceSvcRq.CommercialAutoPolicyQuoteInqRq
  expect(payload.MarketId).toBe('M03')
  expect(payload.CommlAutoLineBusiness.NumVehs).toBe(12)
  expect(payload.InsuredOrPrincipal.GaragingState).toBe('CA')
  expect(() => submission(example, 'M04')).toThrow()
  expect(() => submission(example, 'M99')).toThrow()
  expect(
    submission(example, '').ACORD.InsuranceSvcRq.CommercialAutoPolicyQuoteInqRq.MarketId,
  ).toBeNull()
})
