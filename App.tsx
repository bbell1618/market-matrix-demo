import { useState } from 'react'
import { arc } from 'd3-shape'
import {
  Check,
  ChevronDown,
  CodeXml,
  Download,
  FileJson2,
  Grid2X2,
  RotateCcw,
  Shuffle,
  X,
} from 'lucide-react'
import { Layout } from './Layout'
import { Truck } from './Truck'
import {
  cargo,
  states,
  evaluate,
  example,
  markets,
  headings,
  sample,
  submission,
  type Risk,
} from './rules'

const guide = (
  <>
    <h3>Start with a fleet</h3>
    <p>
      Adjust a trucking risk or generate a seeded example. The controls update every decision
      immediately. Reset returns to the original fleet.
    </p>
    <h3>Read the matrix</h3>
    <p>
      Each row is a fictional market. State and cargo must be allowed, fleet size must be within the
      inclusive range and time in business must reach the minimum. Radius and three-year claims must
      stay at or below their limits. One failed check rules a market out.
    </p>
    <h3>Inspect the output</h3>
    <p>
      Open any row for all six checks. The submission view maps the current risk to simplified
      ACORD-style JSON. Only eligible markets can be targeted. No data leaves this page.
    </p>
  </>
)
const fields = [
  { key: 'units', name: 'Fleet size', min: 1, max: 150, unit: 'trucks' },
  { key: 'miles', name: 'Operating radius', min: 50, max: 2000, step: 50, unit: 'mi' },
  { key: 'years', name: 'Time in business', min: 0, max: 30, unit: 'years' },
  { key: 'losses', name: 'Claims in last 3 years', min: 0, max: 8, unit: 'claims' },
] as const

function Profile({ risk, change, seed }: { risk: Risk; change: (r: Risk) => void; seed: number }) {
  return (
    <section className="panel profile">
      <Truck />
      <div className="settings">
        <div className="flex items-center justify-between">
          <h2>Risk profile</h2>
          <small>{seed ? 'Seed ' + seed : 'Example fleet'}</small>
        </div>
        <div className="choices">
          <label>
            Base state
            <select value={risk.state} onChange={(e) => change({ ...risk, state: e.target.value })}>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Primary cargo
            <select value={risk.cargo} onChange={(e) => change({ ...risk, cargo: e.target.value })}>
              {cargo.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        {fields.map((f) => (
          <label key={f.key}>
            <span className="flex justify-between gap-2">
              {f.name}
              <b>
                {risk[f.key]} {risk[f.key] === 1 ? f.unit.replace(/s$/, '') : f.unit}
              </b>
            </span>
            <input
              aria-label={f.name}
              type="range"
              value={risk[f.key]}
              min={f.min}
              max={f.max}
              step={'step' in f ? f.step : 1}
              onChange={(e) => change({ ...risk, [f.key]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
    </section>
  )
}

function Mark({ pass }: { pass: boolean }) {
  return (
    <span className={pass ? 'yes' : 'no'}>
      {pass ? <Check /> : <X />}
      <span className="sr-only">{pass ? 'Pass' : 'Fail'}</span>
    </span>
  )
}
type Match = ReturnType<typeof evaluate>
function Decisions({ matches, show }: { matches: Match[]; show: () => void }) {
  const [expanded, expand] = useState('')
  const yes = matches.filter((m) => m.eligible).length
  const failures = headings.map((_, i) => matches.filter((m) => !m.checks[i].pass).length)
  const most = Math.max(...failures)
  const ratio = yes / matches.length
  const slice = arc()({
    innerRadius: 27,
    outerRadius: 35,
    startAngle: 0,
    endAngle: ratio * Math.PI * 2,
  })
  return (
    <div className="results">
      <section className="panel overview" aria-live="polite">
        <svg width="78" height="78" aria-hidden="true" viewBox="-39 -39 78 78">
          <circle r="31" stroke="#e3eaf2" strokeWidth="8" fill="none" />
          <path fill="#09836a" d={slice ?? ''} />
          <text textAnchor="middle" y="5" fontSize="14" fontWeight="700">
            {Math.round(100 * ratio)}%
          </text>
        </svg>
        <div>
          <h2>
            {yes} of {matches.length} eligible
          </h2>
          <p>
            {most > 0
              ? headings[failures.indexOf(most)] +
                ' rules exclude ' +
                most +
                ' market' +
                (most === 1 ? '' : 's') +
                '.'
              : 'Every market accepts this risk.'}
          </p>
        </div>
        <button className="primary" onClick={show}>
          <FileJson2 />
          Build submission
        </button>
      </section>
      <section className="panel decisions">
        <div className="matrix-title">
          <h2>Eligibility matrix</h2>
          <small>Expand a market to see its rules</small>
        </div>
        <div className="matrix headings">
          <span>Market</span>
          {headings.map((h) => (
            <span key={h}>{h}</span>
          ))}
          <span>Decision</span>
        </div>
        {matches.map(({ market, checks, eligible }) => {
          const open = expanded === market.id
          return (
            <div key={market.id} className="entry">
              <button
                className="matrix"
                aria-expanded={open}
                onClick={() => expand(open ? '' : market.id)}
              >
                <span className="market">
                  <strong>{market.id}</strong>
                  {market.segment}
                </span>
                {checks.map(({ pass }, i) => (
                  <span className="cell" key={i}>
                    <span className="sr-only">{headings[i]} </span>
                    <Mark pass={pass} />
                  </span>
                ))}
                <span className={eligible ? 'accept' : 'reject'}>
                  {eligible ? 'Eligible' : 'Ineligible'}
                </span>
                <ChevronDown className="chevron" />
              </button>
              {open && (
                <div className="audit">
                  <div>
                    <b>Check</b>
                    <b>Risk</b>
                    <b>Market rule</b>
                  </div>
                  {checks.map(({ pass, rule, actual }, i) => (
                    <div key={i}>
                      <span>
                        <Mark pass={pass} />
                        {headings[i]}
                      </span>
                      <span>{actual}</span>
                      <span>{rule}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </section>
    </div>
  )
}
function Submission({ risk, eligible }: { risk: Risk; eligible: Match[] }) {
  const [requested, set] = useState('')
  const target = eligible.some((m) => m.market.id === requested)
    ? requested
    : (eligible[0]?.market.id ?? '')
  const json = JSON.stringify(submission(risk, target), null, 2)
  return (
    <section className="panel output">
      <h2>ACORD-style submission</h2>
      <p>Simplified synthetic JSON for review. This file is for demonstration only.</p>
      <div className="flex flex-wrap items-end justify-between gap-4 my-5">
        {target ? (
          <label>
            Eligible market
            <select value={target} onChange={(e) => set(e.target.value)}>
              {eligible.map(({ market: m }) => (
                <option key={m.id} value={m.id}>
                  {m.id} · {m.segment}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p role="status">No eligible markets. This draft has no target.</p>
        )}
        <a
          className="primary"
          download="synthetic-submission.json"
          href={'data:application/json;charset=utf-8,' + encodeURIComponent(json)}
        >
          <Download />
          Download JSON
        </a>
      </div>
      <pre tabIndex={0}>{json}</pre>
    </section>
  )
}
export default function App() {
  const [risk, change] = useState(example)
  const [seed, setSeed] = useState(0)
  const [output, view] = useState(false)
  const matches = markets.map((m) => evaluate(risk, m))
  return (
    <Layout
      guide={guide}
      nav={
        <>
          <button aria-pressed={!output} onClick={() => view(false)}>
            <Grid2X2 />
            Market match
          </button>
          <button aria-pressed={output} onClick={() => view(true)}>
            <CodeXml />
            Submission
          </button>
        </>
      }
    >
      <div className="intro">
        <div>
          <h1>{output ? 'Submission builder' : 'Trucking market match'}</h1>
          <p>
            {output
              ? 'Review the current fleet and export its structured risk data.'
              : 'Change a fleet profile to see which markets accept it and why.'}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="secondary"
            onClick={() => {
              setSeed(0)
              change(example)
            }}
          >
            <RotateCcw />
            Reset
          </button>
          <button
            className="secondary"
            onClick={() => {
              setSeed(seed + 1)
              change(sample(seed + 1))
            }}
          >
            <Shuffle />
            New risk
          </button>
        </div>
      </div>
      <div className="workspace">
        <Profile risk={risk} seed={seed} change={change} />
        {output ? (
          <Submission eligible={matches.filter((m) => m.eligible)} risk={risk} />
        ) : (
          <Decisions matches={matches} show={() => view(true)} />
        )}
      </div>
    </Layout>
  )
}
