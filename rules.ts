import { randomStream } from './random'

export const states = ['CA', 'AZ', 'NV', 'TX', 'OR', 'WA']
export const cargo = ['General freight', 'Refrigerated', 'Equipment', 'Building materials']
export type Risk = {
  state: string
  cargo: string
  units: number
  miles: number
  years: number
  losses: number
}
export const example: Risk = {
  state: 'CA',
  cargo: cargo[0],
  units: 12,
  miles: 350,
  years: 5,
  losses: 1,
}

export function sample(seed: number): Risk {
  const draw = randomStream(Math.imul(seed, 0x9e3779b1))
  const pick = (list: string[]) => list[Math.floor(draw() * list.length)]
  return {
    state: pick(states),
    cargo: pick(cargo),
    units: 1 + Math.floor(draw() * 40),
    miles: 50 + 50 * Math.floor(draw() * 20),
    years: Math.floor(draw() * 12),
    losses: Math.floor(draw() * 4),
  }
}

type Market = {
  id: string
  segment: string
  states: string[]
  cargo: string[]
  fleet: [number, number]
  radius: number
  experience: number
  losses: number
}
export const markets: Market[] = [
  {
    id: 'M01',
    segment: 'Regional',
    states: ['CA', 'AZ', 'NV'],
    cargo: cargo.slice(0, 2),
    fleet: [5, 25],
    radius: 500,
    experience: 3,
    losses: 2,
  },
  {
    id: 'M02',
    segment: 'Small fleet',
    states,
    cargo,
    fleet: [1, 10],
    radius: 500,
    experience: 1,
    losses: 1,
  },
  {
    id: 'M03',
    segment: 'Long haul',
    states,
    cargo: cargo.slice(0, 3),
    fleet: [10, 80],
    radius: 2000,
    experience: 5,
    losses: 1,
  },
  {
    id: 'M04',
    segment: 'Local',
    states: ['CA', 'OR', 'WA'],
    cargo,
    fleet: [1, 20],
    radius: 150,
    experience: 2,
    losses: 0,
  },
  {
    id: 'M05',
    segment: 'Preferred',
    states,
    cargo,
    fleet: [6, 50],
    radius: 750,
    experience: 4,
    losses: 1,
  },
  {
    id: 'M06',
    segment: 'Heavy cargo',
    states: ['AZ', 'NV', 'TX'],
    cargo: cargo.slice(2),
    fleet: [5, 60],
    radius: 1000,
    experience: 3,
    losses: 2,
  },
  {
    id: 'M07',
    segment: 'Large fleet',
    states,
    cargo,
    fleet: [25, 150],
    radius: 1500,
    experience: 7,
    losses: 3,
  },
  {
    id: 'M08',
    segment: 'Cold chain',
    states,
    cargo: [cargo[1]],
    fleet: [2, 30],
    radius: 500,
    experience: 2,
    losses: 1,
  },
]

export const headings = ['State', 'Cargo', 'Fleet', 'Radius', 'Years', 'Claims']
export function evaluate(r: Risk, m: Market) {
  const [min, max] = m.fleet
  const checks = [
    { pass: m.states.includes(r.state), actual: r.state, rule: m.states.join(', ') },
    { pass: m.cargo.includes(r.cargo), actual: r.cargo, rule: m.cargo.join(', ') },
    {
      pass: r.units >= min && r.units <= max,
      actual: r.units + (r.units === 1 ? ' truck' : ' trucks'),
      rule: min + '–' + max + ' trucks',
    },
    { pass: r.miles <= m.radius, actual: r.miles + ' mi', rule: 'Up to ' + m.radius + ' mi' },
    {
      pass: r.years >= m.experience,
      actual: r.years + ' yr',
      rule: 'At least ' + m.experience + ' yr',
    },
    { pass: r.losses <= m.losses, actual: String(r.losses), rule: 'Up to ' + m.losses },
  ]
  return { market: m, checks, eligible: checks.every((c) => c.pass) }
}

export function submission(r: Risk, target: string) {
  const match = markets.find((m) => m.id === target)
  if (target && (!match || !evaluate(r, match).eligible)) throw new Error('Ineligible market')
  return {
    ACORD: {
      InsuranceSvcRq: {
        CommercialAutoPolicyQuoteInqRq: {
          DemoOnly: true,
          MarketId: target || null,
          InsuredOrPrincipal: {
            ApplicantId: 'SYNTHETIC-FLEET',
            GaragingState: r.state,
            YearsInBusiness: r.years,
          },
          CommlAutoLineBusiness: {
            NumVehs: r.units,
            PrimaryCargo: r.cargo,
            RadiusMiles: r.miles,
            ClaimsPast36Months: r.losses,
          },
        },
      },
    },
  }
}
