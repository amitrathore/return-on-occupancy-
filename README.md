# Return on Occupancy

Source for [returnonoccupancy.com](https://returnonoccupancy.com): the living book and knowledge platform for *Return on Occupancy: Engineering Financial Outcomes in the Occupancy Economy*.

## Stack

Astro (static output) · TypeScript (strictest) · MDX · React islands for interactive tools · Tailwind CSS · Vitest · Cloudflare Pages.

## Development

Requires Node 22.23.4 or later (see `.nvmrc`).

```sh
npm install
npm run dev              # local dev server
npm test                 # all tests
npm run test:financial   # financial reference tests only
npm run check            # type check
npm run build            # static build to dist/
npm run verify           # check + test + build
npm run test:e2e         # accessibility (axe, WCAG 2.2 AA), layout, JS budgets, key flows (after build)
npm run editions         # rebuild book PDF and EPUB into public/downloads
npm run resources        # rebuild framework overview PDF and Excel model (formulas verified)
```

## Layout

```
docs/                     methodology and project documentation
src/lib/finance/          financial calculation engine (pure TypeScript, no UI imports)
src/lib/formatting/       display formatting (percent, currency, numbers)
src/pages/                routes
tests/financial/          methodology reference tests (IDs match docs §13) and edge cases
tests/unit/               other unit tests
```

## Financial engine

`src/lib/finance` implements [the financial methodology](docs/financial-methodology.md) (v1.0.0). Every calculation returns a `Result`:

- `{ status: "ok", value, unit, formulaVersion, assumptions, warnings }`
- `{ status: "undefined", value: null, reason, ... }` when a value cannot be computed (for example, zero capacity)
- `{ status: "invalid", value: null, issues }` for bad input, with field-level messages

It never returns `NaN` or `Infinity` and never silently clamps. If the code and the methodology document disagree, the document wins.

## Documentation

- [Financial methodology](docs/financial-methodology.md): definition of ROO, the three-factor identity, conventions and reference tests (v1.0.0, approved)
- [Design system](docs/design-system.md): tokens, typography, occupancy grid, logo
- [Content workflow](docs/content-workflow.md): review stages, publishing gate, preview builds
- [Forms](docs/forms.md): contact and updates forms, Cloudflare D1 and Turnstile setup, reading submissions
