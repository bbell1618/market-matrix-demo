# Market Matrix · Trucking eligibility rules

[Open the live demo](https://bbell1618.github.io/market-matrix-demo/)

An explainable rules engine that screens a trucking risk against eight fictional markets and builds a simplified ACORD-style JSON submission. All profiles, rules and market identifiers are synthetic.

**Try it.** The example fleet passes three markets. Expand M02 to see why 12 trucks exceed its limit. Reduce the fleet to 10 trucks and check how the decisions change. Choose **Build submission** to review and download the current risk.

## How it works

[rules.ts](rules.ts) holds the market definitions and the evaluation function. Each market receives all six checks, even after a failure.

| Input | Pass condition |
| --- | --- |
| Base state | Listed in the market’s operating states |
| Primary cargo | Listed among accepted cargo types |
| Fleet size | Within the inclusive truck count range |
| Operating radius | At or below the mileage cap |
| Time in business | At or above the minimum years |
| Claims in the last three years | At or below the maximum count |

Eligibility requires all six checks to pass. Expand any row to compare the risk with each rule. The ring shows the eligible share. A market can fail several checks, so exclusion counts can overlap.

**New risk** advances a deterministic seed, starting at 1. **Reset** returns to the fixed example and restarts that sequence. Manual edits take effect immediately.

## Submission

The builder maps the profile into a demonstration commercial auto quote inquiry with a synthetic applicant ID and an eligible market ID. If no market qualifies, the draft carries a null market ID. The file is a simplified example and does not implement or validate an official ACORD schema. Nothing is transmitted or submitted.

## Run locally

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, including `/market-matrix-demo/`. Run the following commands to test, type-check, build and preview the production bundle.

```sh
npm test
npm run build
npm run preview
```

This is a browser-only React and TypeScript app built with Vite. Tailwind CSS, Inter, Lucide icons and the D3 arc generator are bundled locally. Vitest covers the core calculations. No backend, credentials or external runtime services are required.

## GitHub Pages

Select **GitHub Actions** as the Pages source in repository settings. The [workflow](.github/workflows/pages.yml) tests and builds pull requests. A push to `main` or a manual run on `main` publishes `dist/` at the repository subpath.
