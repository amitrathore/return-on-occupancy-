---
title: "Net Operating Income"
description: "The operating profit of a property before financing, depreciation, capital expenditure and income tax. The return in Asset ROO."
name: "Net Operating Income"
abbreviation: "NOI"
formula: "\\text{NOI} = \\text{property operating revenue} - \\text{property operating expenses}"
formulaText: "Property operating revenue \u2212 property operating expenses"
inputs:
  - { name: "Property operating revenue", unit: "currency", description: "Occupancy and ancillary revenue." }
  - { name: "Property operating expenses", unit: "currency", description: "Excluding debt service, depreciation, capex, income tax and unallocated overhead; including a market management fee." }
unit: "currency per year"
methodologyVersion: "1.0.0"
layer: profitability
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["financial-intelligence", "return-on-occupancy"]
relatedGlossary: ["net-operating-income"]
relatedTools: ["roo-calculator", "asset-value"]
---
The operating profit of a property before financing, depreciation, capital expenditure and income tax. The return in Asset ROO.

## Formula

$$
\text{NOI} = \text{property operating revenue} - \text{property operating expenses}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Property operating revenue | currency | Occupancy and ancillary revenue. |
| Property operating expenses | currency | Excluding debt service, depreciation, capex, income tax and unallocated overhead; including a market management fee. |

## Example

$20.3M revenue less $9.5M operating expenses: NOI of $10.8M. *(Hypothetical figures.)*

## Interpretation

The basis of real estate valuation (value = NOI ÷ cap rate) and of Asset ROO.

## Financial statement relationship

Sits between revenue and financing costs on the property P&L.

## Applicable industries

Real estate and asset-heavy occupancy businesses.

## Common mistakes

- Leaving out a management fee for self-managed assets.
- Deducting capital expenditure inside operating expenses.

## Limitations

Excludes capital needs; review with maintenance capital.
