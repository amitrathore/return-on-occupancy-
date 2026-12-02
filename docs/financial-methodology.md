# Return on Occupancy — Financial Methodology

| | |
|---|---|
| **Document status** | Approved by author |
| **Methodology version** | 1.1.0 |
| **Owner** | Amit Rathore (author) |
| **Last updated** | 2026-12-02 |

> Return on Occupancy (ROO) is an **authoritative financial management framework** with a fixed,
> versioned definition (this document). It is a management framework, not a GAAP or IFRS
> accounting standard.

---

## 1. Purpose

This document defines how ROO is calculated, which conventions apply, and how edge cases are
handled. It is the single source of truth for:

- the financial calculation engine (`src/lib/finance`) and its tests,
- every calculator that displays ROO or its factors,
- the framework, metric and glossary pages that explain it,
- Chapter 6 of the book, *The Occupancy Equation*.

If code and this document disagree, this document wins and the code is a bug. Any change to a
formula requires a methodology version bump and a changelog entry (§16).

---

## 2. The idea in one paragraph

Return on capital is already a well-understood measure. What ROO adds is an **explanation of
where that return comes from in a business that monetizes capacity over time**. ROO breaks
return on capital into three factors, each matching a management question an owner can act on:

1. **Margin** — of every dollar we actually earn, how much do we keep?
2. **Economic Occupancy** — of everything our capacity could earn at our own asking price, how
   much do we actually earn?
3. **Capacity Yield** — how much earning power did each dollar of capital buy?

The three factors multiply back exactly to return on capital, so ROO always reconciles to a
number an accountant can check. The decomposition shows *which lever moved*. That is the part
conventional reporting does not show.

---

## 3. Notation and conventions

### 3.1 Unit-time

All capacity is measured in **unit-time**: unit-nights, unit-months, desk-hours, space-minutes,
square-foot-years, kW-months, and so on. A snapshot count of units is never divided into a period
revenue figure without converting it to unit-time over the same period.

| Symbol | Meaning | Unit |
|---|---|---|
| `AU` | Available unit-time in the period (capacity that could be monetized) | unit-time |
| `TU` | Total controlled unit-time, including unavailable inventory (renovation, down) | unit-time |
| `OU` | Occupied unit-time (physically occupied / contracted, per industry definition — §10) | unit-time |
| `r` | Reference rate per unit-time (§6, D1) | currency / unit-time |
| `PR` | Potential Revenue = Σ (available unit-time × reference rate) | currency |
| `B` | Billed occupancy revenue, after discounts and concessions | currency |
| `RR` | Realized Revenue = recognized occupancy revenue net of credit loss | currency |
| `A` | Ancillary revenue (§6, D4) | currency |
| `R` | Return: NOI (Asset lens) or NOPAT (Enterprise lens) — §5 | currency |
| `IC` | Average invested capital for the period (§6, D2) | currency |

### 3.2 Time basis

- ROO is an **annual** rate. The reference period is a fiscal year or trailing twelve months
  (TTM).
- For a shorter period, return and revenue are annualized with **actual calendar days**:
  `annualized = value × 365 / days_in_period` (366 in a leap year when the period lies in it).
  30-day months are never assumed.
- Seasonal businesses (hospitality, student housing, marinas, self-storage to some extent)
  **should use TTM**. An annualized peak month is not a meaningful ROO, and calculators must warn
  when a sub-annual period is annualized.
- `PR` and `RR` must cover the same period as `R`.

### 3.3 Percentages and rounding

- The engine works with ratios (0.0600). The presentation layer turns them into percentages
  (6.00%).
- The engine never rounds intermediate values. Display rounding is one decimal for factors, two
  decimals for ROO, and currency to the currency's minor unit (zero decimals for JPY, etc.).
- Reported factors are rounded independently, so the displayed product can differ from the
  displayed ROO in the last digit. A footnote in calculators says this.

---

## 4. The ROO identity

### 4.1 Core (three-factor) form

```
          R          R          RR          PR
ROO  =  ----  =  -------  ×  -------  ×  -------
         IC         RR          PR          IC

      =  Margin  ×  Economic Occupancy  ×  Capacity Yield
            M               EO                  CY
```

| Factor | Definition | Reads as | Primary intelligence dimensions |
|---|---|---|---|
| **Margin (M)** | `R / RR` | Share of realized revenue kept as return | Financial, Retention, Demand |
| **Economic Occupancy (EO)** | `RR / PR` | Share of capacity's potential revenue actually captured | Occupancy, Revenue, Demand |
| **Capacity Yield (CY)** | `PR / IC` | Potential revenue bought per dollar of capital | Capital |

Because the intermediate terms cancel, `M × EO × CY = R / IC` **always**. This is an algebraic
identity, not an approximation.

### 4.2 Extended form: decomposing Economic Occupancy

Economic Occupancy can be split further into three operational drivers:

```
          RR        OU          B            RR
EO  =  ------  =  ----  ×  ---------  ×  -------
          PR        AU       OU × r          B

    =  Physical      ×   Rate          ×   Credit
       Occupancy         Realization       Realization
         (PO)              (RZ)              (CR)
```

| Driver | Definition | Captures |
|---|---|---|
| **Physical Occupancy (PO)** | `OU / AU` | How much capacity is filled |
| **Rate Realization (RZ)** | `B / (OU × r)` | Price achieved vs. own asking rate (discounts, concessions, loss-to-lease, premiums) |
| **Credit Realization (CR)** | `RR / B` | Revenue retained after bad debt / credit loss |

This matches established multifamily and self-storage practice, where *economic occupancy* =
(gross potential rent − vacancy loss − concessions − credit loss) / gross potential rent. ROO
uses the same concept on purpose and applies it to every industry.

`RZ` can exceed 100% (pricing above the asking rate through dynamic pricing, premiums or
renewals). `PO` and `CR` are bounded by [0, 1].

### 4.3 Full form with ancillary revenue

When a business earns revenue that is not the sale of capacity time (hotel F&B, storage
insurance, parking at an apartment community, coworking services), the identity becomes:

```
ROO  =  M  ×  EO_core  ×  (1 + a)  ×  CY

where   a = A / RR_core            (Ancillary Ratio)
        RR = RR_core + A           (total realized revenue)
        M  = R / RR                (margin on total realized revenue)
        EO_core = RR_core / PR     (Economic Occupancy on occupancy revenue only)
```

This keeps Economic Occupancy a pure measure of capacity monetization and reports the ancillary
contribution as a separate visible factor. See D4 in §6.

### 4.4 Computation rule

The engine **computes ROO directly as `R / IC`** and computes each factor independently. It then
checks that the product of the factors equals ROO within a tolerance of `1e-9` (relative). If any
factor is undefined (§7), ROO is still reported when `R / IC` is meaningful, but the decomposition
is marked unavailable along with the reason.

---

## 5. Two lenses, one identity

Both lenses use the same three-factor identity. Only the definitions of `R` and `IC` change.

| | **Asset ROO** (default) | **Enterprise ROO** |
|---|---|---|
| Return `R` | Net Operating Income (NOI) | Net Operating Profit After Tax (NOPAT) |
| Invested capital `IC` | Gross undepreciated asset cost basis | Net operating invested capital |
| Perspective | Property / asset / portfolio | Operating company, consolidated business |
| Familiar equivalent | Yield on cost | Return on invested capital (ROIC) |
| Tax | Pre-tax | After an explicit operating-tax assumption |
| Primary audience | Owners, asset managers, operators | CFOs, PE, institutional investors |

### 5.1 Asset lens definitions

- **NOI** = occupancy revenue + ancillary revenue − property operating expenses. Excludes debt
  service, depreciation and amortization, income taxes, capital expenditures and corporate
  overhead not allocated to the asset. Property management fees *are* included as an operating
  expense (at market rate if self-managed), so that owner-operated and third-party-managed assets
  can be compared.
- **Invested capital (cost basis)** = purchase price or development cost + capitalized
  acquisition costs + cumulative capital expenditure, **without** subtracting depreciation.
  Averaged over the period (D2).

### 5.2 Enterprise lens definitions

- **NOPAT** = EBIT × (1 − operating tax rate). EBIT is after depreciation and corporate G&A.
  The operating tax rate is an explicit, disclosed input. For pass-through entities and REITs, a
  0% entity-level rate may be appropriate and must be stated.
- **Net operating invested capital** = operating fixed assets (net of accumulated depreciation) +
  right-of-use assets + net working capital − non-interest-bearing operating liabilities. This
  follows standard ROIC practice so that Enterprise ROO reconciles to a conventional ROIC
  calculation.
- Leases: right-of-use assets are included in `IC`. Lease expense is treated consistently with
  the accounting standard the business reports under (ASC 842 / IFRS 16), and the treatment is
  disclosed.

### 5.3 Do not mix

A result must never combine an Asset-lens numerator with an Enterprise-lens denominator, or the
other way round. The engine enforces this with a `lens` parameter. It does not accept a
free-floating `R` and `IC`.

---

## 6. Methodology defaults

These decisions make ROO well defined. All were approved by the author for version 1.0.0
(§15).

### D1 — Reference rate for Potential Revenue

**Default:** the business's **own asking (rack / street / list) rate**, per unit type, in effect
for each sub-period, weighted by available unit-time.

`PR = Σ over unit types u and sub-periods t of AU(u,t) × r(u,t)`

**Why:** It is observable, internal and auditable. It measures how well the business converts its
*own* pricing intent into revenue.

**Known risk:** Lowering the asking rate makes Economic Occupancy look better. Mitigations:
- the reference-rate source is always disclosed next to EO;
- calculators show EO sensitivity to the reference rate;
- an optional **market reference rate** (independent comparables) can be supplied as a secondary
  view. EO against market rate answers a different question: how well we monetize compared with
  the market.

**Alternatives considered:** market rate (more objective but often unavailable and contestable);
budget rate (easy to manipulate); trailing average achieved rate (circular).

### D2 — Capital basis

**Default (Asset lens):** gross undepreciated cost basis, averaged as
`(IC_begin + IC_end) / 2`. Time-weighted averaging is used instead when a capital event larger
than 10% of beginning capital happens mid-period.

**Why not market value?** If `IC` = market value = NOI / cap rate, then Asset ROO = NOI / (NOI /
cap rate) = **cap rate**. The metric becomes a market valuation input and stops measuring
management performance. A market-value variant may be shown as a secondary *return on current
value*, clearly labelled as equivalent to the implied cap rate.

**Why not depreciated book value?** Depreciated basis makes returns rise as assets age, which
rewards under-investment.

### D3 — Asset-light and capital-light businesses

Third-party managers, franchisors, master-lease operators and some coworking models control
capacity with very little capital, so Capacity Yield becomes extreme or meaningless.

**Default:**
- `IC ≤ 0` → ROO and CY are **not meaningful (NM)**. The calculator explains why and still shows
  Margin × Economic Occupancy (*Return on Revenue Potential*, `R / PR`).
- `CY > 1.0` (less than one year of potential revenue in invested capital) → ROO is shown with a
  **capital-light warning**: the result is dominated by the capital basis and is not comparable
  with asset-owning businesses.
- A dedicated operator lens (e.g. return per unit-time under management) is deferred to a later
  methodology version.

### D4 — Ancillary revenue

**Default:** use the full form (§4.3). Ancillary revenue is included in total realized revenue
and in Margin, excluded from Potential Revenue, and reported as its own **Ancillary Ratio** factor
`(1 + a)`. Economic Occupancy is always reported on occupancy revenue only (`EO_core`).

**Why:** This keeps the identity exact, keeps EO comparable across industries, and still credits
ancillary revenue to ROO.

**Alternatives considered:**
- (A) Include ancillary revenue in RR without separating it: EO can exceed 100% for reasons that
  have nothing to do with occupancy, which makes it hard to interpret.
- (B) Exclude ancillary revenue entirely: understates return and breaks reconciliation with
  reported NOI / NOPAT.

**Classification:** What counts as ancillary is defined per industry (§10). Revenue the occupant
must pay to occupy (mandatory fees bundled into the occupancy price) is occupancy revenue, not
ancillary.

### D5 — Unit-time and period basis

**Default:** all capacity in unit-time (§3.1); annual rate on actual calendar days; TTM preferred
for seasonal businesses (§3.2). `AU` excludes inventory that is unavailable for reasons the
business does not control (e.g. regulatory closure) and **includes** inventory that is offline by
management choice (e.g. units held vacant for renovation), so that the cost of choosing to keep
units offline is visible in Physical Occupancy. The `TU`-based *Total Capacity Utilization*
metric is reported separately.

---

## 7. Undefined, not meaningful and invalid values

The engine returns `value: null` together with a reason. It never returns `NaN`, `Infinity` or a
silently clamped number.

| Condition | ROO | M | EO | CY | Engine behaviour |
|---|---|---|---|---|---|
| `IC ≤ 0` | NM | as computed | as computed | NM | Explain; show `R / PR` (D3) |
| `RR = 0` | as computed | undefined | 0 | as computed | Decomposition unavailable |
| `PR = 0` | as computed | as computed | undefined | 0 | Decomposition unavailable |
| `AU = 0` | — | — | undefined | — | "No available capacity in period" |
| `R < 0` | negative, shown | negative, shown | — | — | Valid; display with sign and text |
| `OU > AU` | — | — | — | — | **Validation error** |
| `EO > 1` or `RZ > 1` | — | — | shown | — | Valid; info note (pricing above reference) |
| `CY > 1` | shown + warning | — | — | shown + warning | Capital-light warning (D3) |
| Negative capacity, rate or revenue input | — | — | — | — | **Validation error** |
| Sub-annual period annualized | shown + warning | — | — | — | Seasonality warning (§3.2) |

---

## 8. Worked example

**Portfolio:** 1,000 apartments. Asking rent $1,800/month. Fully available all year.
Invested capital at cost: $180M. Asset lens.

`PR = 1,000 units × 12 months × $1,800 = $21.6M`

### 8.1 Baseline

| Input | Value |
|---|---|
| Realized revenue | $20.3M |
| Operating expenses | $9.5M |
| NOI | $10.8M |

| Factor | Calculation | Value |
|---|---|---|
| Margin | 10.8 / 20.3 | 53.2% |
| Economic Occupancy | 20.3 / 21.6 | 94.0% |
| Capacity Yield | 21.6 / 180 | 12.0% |
| **Asset ROO** | 10.8 / 180 | **6.00%** |

Extended EO for this baseline: Physical Occupancy 95.5% × Rate Realization 99.0% ×
Credit Realization 99.4% ≈ 94.0%.

### 8.2 Scenarios

| Scenario | RR | NOI | IC | M | EO | CY | **ROO** |
|---|---|---|---|---|---|---|---|
| Baseline | 20.3 | 10.8 | 180 | 53.2% | 94.0% | 12.0% | **6.00%** |
| **A. Buy occupancy:** 99% physically occupied through a month-free concession and heavy marketing; opex +$0.6M | 20.6 | 10.5 | 180 | 51.0% | 95.4% | 12.0% | **5.83%** |
| **B. Optimize:** better pricing and retention; opex −$0.2M | 21.1 | 11.8 | 180 | 55.9% | 97.7% | 12.0% | **6.56%** |
| **C. Invest:** $10M amenity programme lifts asking and achieved rent 5%; opex flat | 21.315 | 11.815 | 190 | 55.4% | 94.0% | 11.9% | **6.22%** |

($ in millions.)

**What the decomposition shows:**

- **Scenario A** is the book's central point in a single row. Physical occupancy rises from 95.5%
  to 99%, yet ROO *falls*. Concessions pull Rate Realization down (≈ 96.9%), so Economic
  Occupancy only reaches 95.4%, and the extra acquisition and turnover cost reduces Margin. The
  usual occupancy report would call this an improvement.
- **Scenario B** improves both Margin and Economic Occupancy without new capital.
- **Scenario C** slightly *lowers* Capacity Yield (more capital per dollar of potential revenue)
  but raises ROO overall. Whether it is worth doing depends on the incremental return (§9).

### 8.3 Enterprise lens on the same baseline

Additional assumptions: depreciation $4.0M, corporate G&A $0.8M, operating tax rate 21%, net
operating invested capital $160M.

| Line | Value |
|---|---|
| EBIT = 10.8 − 4.0 − 0.8 | $6.0M |
| NOPAT = 6.0 × (1 − 0.21) | $4.74M |
| Margin = 4.74 / 20.3 | 23.3% |
| Economic Occupancy | 94.0% |
| Capacity Yield = 21.6 / 160 | 13.5% |
| **Enterprise ROO** = 4.74 / 160 | **2.96%** |

---

## 9. Incremental ROO for decisions

For a capital project or operating initiative, compare stabilized states:

```
Incremental ROO = ΔR / ΔIC
```

Scenario C: `(11.815 − 10.8) / (190 − 180) = 1.015 / 10 = 10.2%`.

A project is accretive to ROO when its incremental ROO exceeds the current ROO. Whether it creates
value depends on whether it exceeds the cost of capital. Calculators show both comparisons. When
`ΔIC = 0` (pure operating initiatives), report `ΔR` and the change in each factor instead.

---

## 10. Industry mapping

Each industry page and preset must state its own definitions. Starting set:

| Industry | Unit-time | Occupied means | Reference rate `r` | Typical ancillary revenue | Notes |
|---|---|---|---|---|---|
| Multifamily | unit-month | Leased and in possession | Asking / market-ready rent by floor plan | Parking, storage, pet, utility rebill (if optional) | EO matches industry economic occupancy |
| Hospitality | room-night | Room night sold | Best Available Rate (BAR) average for the night | F&B, spa, parking, resort fees (if optional) | `EO_core = RevPAR / reference rate`; rack rates are often fictional, so BAR is preferred |
| Self-storage | unit-month or rentable-sq-ft-month | Rented | Street rate by unit size | Insurance / protection plans, merchandise, truck rental | Existing-customer rate increases show up as RZ > 100% |
| Commercial office | rentable-sq-ft-year | Leased (contractual) | Asking rent, gross or net as reported | Parking, amenities | Contractual vs. physical occupancy differ, so the definition must be stated |
| Coworking | desk-month or desk-hour | Contracted membership | List membership price | Meeting rooms, services | Often capital-light (D3) |
| Parking | space-hour | Space in use / paid | Posted rate by time band | — | Time-of-day pricing needs sub-period `r` |
| Senior living | bed-day or unit-month | Resident in residence | Published monthly rate by care level | Care-level fees may be occupancy revenue | Optimization subject to welfare constraints |
| Data centers | kW-month or rack-month | Contracted capacity | List price per kW | Power pass-through, cross-connects | Power is often the binding capacity unit |

---

## 11. Relationship to existing metrics

ROO does not replace existing metrics. It connects them.

| Existing metric | Relationship to ROO |
|---|---|
| ROIC | Enterprise ROO equals ROIC computed on the same basis |
| Yield on cost / development yield | Asset ROO equals yield on cost |
| Cap rate | Asset ROO computed on market value equals the implied cap rate (D2) |
| Economic occupancy (multifamily, self-storage) | Identical to ROO's EO factor |
| RevPAR | `RevPAR = EO_core × reference rate` (per available unit-time) |
| ADR | `ADR = RZ × reference rate`, for occupied unit-time |
| Gross Rent Multiplier | `CY = 1 / GRM` when GRM is measured on potential rent and cost basis |
| NOI margin | Asset-lens Margin |
| DuPont ROE | ROO follows the same multiplicative decomposition approach, applied to occupiable capacity |

**What is new** is the decomposition itself: one identity that ties operational capacity
monetization (EO and its drivers), cost discipline (M) and capital efficiency (CY) to return on
capital, applied consistently across industries.

---

## 12. Limitations

- ROO is a **period** measure. It does not capture the long-term value of a lease signed late in
  the period, or residual asset value. Lifetime value and asset value tools cover those.
- ROO does not measure **risk**. Two assets with equal ROO can have very different volatility,
  leverage, tenant concentration or regulatory exposure.
- ROO is **unlevered**. Financing structure is outside the identity. Return on equity and DSCR
  are reported separately.
- The quality of EO depends on the reference rate (D1).
- Cross-industry comparison of ROO **levels** is limited by different capital intensity. The
  factors are more comparable than the total.
- Optimizing ROO in regulated or welfare-sensitive sectors (senior living, healthcare-adjacent,
  affordable housing) must respect non-financial obligations. These are constraints, not
  variables to optimize away.

---

## 13. Reference test cases

Every case below becomes an automated test in `tests/financial/`. Every production calculator
needs independently reviewed reference examples in addition to these.

### 13.1 From the development brief

| # | Scenario | Expected |
|---|---|---|
| B1 | 180 occupied of 200 available | Physical Occupancy 90% |
| B2 | $18,000 acquisition cost, 30 new contracts | Cost Per Occupancy $600 |
| B3 | 20 vacant units at $1,800/month | $36,000 theoretical monthly vacancy loss |
| B4 | $2.4M annual NOI, 5% cap rate | $48M implied asset value |
| B5 | $500,000 NOPAT, $10M average invested capital | 5% Enterprise ROO |
| B6 | Zero available capacity | Occupancy undefined, with explanatory message |
| B7 | Zero new contracts | CPO undefined, with explanatory message |
| B8 | Zero or invalid cap rate | Validation error |
| B9 | Optimal-occupancy model, defaults, $5 steps $60–$160 | Best tested price $135, occupancy 72.25%, profit $2,852,693.75 |
| B10 | Optimal-occupancy model at $100 | Occupancy 95%, profit $2,594,000 |

### 13.2 ROO identity

| # | Scenario | Expected |
|---|---|---|
| R1 | §8.1 baseline | M 0.532020, EO 0.939815, CY 0.120000, ROO 0.060000 |
| R2 | §8.2 A | ROO 0.058333 |
| R3 | §8.2 B | ROO 0.065556 |
| R4 | §8.2 C | ROO 0.062184; incremental ROO 0.1015 |
| R5 | §8.3 Enterprise | NOPAT 4.74M; ROO 0.029625 |
| R6 | Any valid input set | `|M × EO × CY − ROO| / |ROO| < 1e-9` |
| R7 | Extended EO | `PO × RZ × CR = EO` within tolerance |
| R8 | Ancillary form | `M × EO_core × (1 + a) × CY = ROO` within tolerance |
| R9 | `IC = 0` | ROO NM with reason; `R / PR` returned |
| R10 | `IC < 0` | ROO NM with reason |
| R11 | `CY > 1` | ROO returned with capital-light warning |
| R12 | `OU > AU` | Validation error |
| R13 | `R < 0` | Negative ROO, no error |
| R14 | Asset `R` with Enterprise `IC` | Rejected by type / validation |
| R15 | 90-day period annualized | Uses 365 / 90; seasonality warning present |
| R16 | Market-value `IC` = NOI / 5% | Asset ROO = 5.00% (equals cap rate) |

---

## 14. Integrated simulator

The integrated simulator (`/tools/financial-simulator`) models one stabilized asset for one year and carries
operating drivers through the income statement, cash flow and balance sheet to Asset ROO and value. It adds no new
definition of ROO: ROO is computed by §4 from the simulator's NOI, potential revenue, occupancy and ancillary revenue
and average gross cost basis.

### 14.1 Inputs

Units, own asking rate per unit-month (D1), other vacancy, move-outs per occupied unit-year, days to re-occupy, rate
realization, credit loss, ancillary revenue per occupied unit-month, fixed operating expenses, variable cost per
occupied unit-month, cost per turn, management fee rate (imputed at market when self-managed, O9), recurring capex per
unit-year, gross cost basis, project investment, loan-to-cost, interest rate, depreciable share, useful life, entity
tax rate and cap rate.

### 14.2 Occupancy

Each occupied unit-year produces `t` move-outs, each leaving the unit empty for `d` days. In steady state the share of
units empty because of turnover is `PO × t × d / 365`, so

```
PO = (1 − v) / (1 + t × d / 365)
```

where `v` is other vacancy. For nightly businesses a stay is a turn and `d` is usually zero.

### 14.3 Statements

- Potential revenue `PR = units × asking rate × 12`; vacancy loss `PR × (1 − PO)`; concessions
  `PR × PO × (1 − rate realization)`; credit loss on billed revenue.
- `NOI = occupancy revenue + ancillary − fixed − variable − move-ins × cost per turn − fee × total revenue`.
- Project investment is made at the start of the year; recurring capex evenly through it. Average invested capital
  is the mean of opening and closing gross cost.
- Depreciation is straight-line on the depreciable share of average cost. Debt is `loan-to-cost × opening cost`,
  interest-only. Tax applies to positive pre-tax income.
- The balance sheet starts from a newly acquired asset funded by debt and equity, with no cash and no distributions.
  It balances by construction: cash equals the year's net cash flow.
- Asset value is `NOI / cap rate`, not meaningful when NOI ≤ 0.

### 14.4 Scenarios

A scenario applies levers to the baseline (percent changes to asking rate, move-outs, ancillary revenue and costs;
point changes to vacancy, rate realization and credit loss; days to re-occupy; project investment). Out-of-range
results are invalid, never clamped.

- **What moved ROO**: `ΔROO` is split across Margin, Economic Occupancy, the ancillary factor and Capacity Yield in
  proportion to each factor's `Δ ln`. Defined only when ROO and all factors are positive in both cases.
- **What moved NOI**: levers are applied cumulatively in a fixed order; the steps sum to the total change.
- **Incremental ROO** (§9) is reported when the scenario adds capital.

Reference cases S1–S11 are in `tests/financial/simulator.test.ts`.

---

## 15. Decision record

| # | Decision | Outcome (v1.0.0) |
|---|---|---|
| O1 | Definition of ROO | The three-factor identity (§4) **is** the definition of Return on Occupancy |
| O2 | Factor names | Margin, Economic Occupancy, Capacity Yield |
| O3 | Reference rate (D1) | Business's own asking rate; market rate as optional secondary view; source always disclosed |
| O4 | Capital basis (D2) | Gross undepreciated cost basis, period average |
| O5 | Asset-light handling (D3) | `IC ≤ 0` → NM with `R / PR` shown; `CY > 1` → capital-light warning; operator lens deferred |
| O6 | Ancillary revenue (D4) | Separate Ancillary Ratio factor; EO on occupancy revenue only |
| O7 | Offline-by-choice inventory (D5) | Counted as available capacity |
| O8 | Default public lens | Asset ROO; Enterprise ROO as advanced option |
| O9 | Self-managed assets | Market-rate management fee imputed in NOI |
| O10 | Public status | Authoritative from launch. Not described as a GAAP/IFRS standard. Worked examples are presented as worked examples, without hedging labels |

Future changes to any of these require a methodology version bump and a changelog entry.

---

## 16. Changelog

| Version | Date | Change |
|---|---|---|
| 1.1.0 | 2026-12-02 | Added the integrated simulator (§14); no changes to existing formulas |
| 1.0.1 | 2026-12-02 | Removed hedging labels from worked examples and tools; no formula changes |
| 1.0.0 | 2026-12-02 | Author approved all methodology decisions (§15); ROO presented as authoritative, not provisional |
| 0.1.0 | 2026-12-02 | Initial draft: three-factor identity, Asset and Enterprise lenses, defaults D1–D5, worked examples, reference tests |
