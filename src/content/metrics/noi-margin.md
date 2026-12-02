---
title: "NOI Margin"
description: "The share of property revenue that becomes NOI. The Margin factor of Asset ROO."
name: "NOI Margin"
formula: "\\text{NOI Margin} = \\frac{\\text{NOI}}{\\text{property operating revenue}}"
formulaText: "NOI / property operating revenue"
inputs:
  - { name: "NOI", unit: "currency", description: "Net operating income." }
  - { name: "Property operating revenue", unit: "currency", description: "Total realized revenue." }
unit: "%"
methodologyVersion: "1.0.0"
layer: profitability
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["financial-intelligence", "return-on-occupancy"]
relatedGlossary: ["margin", "net-operating-income"]
relatedTools: ["roo-calculator"]
---
The share of property revenue that becomes NOI. The Margin factor of Asset ROO.

## Formula

$$
\text{NOI Margin} = \frac{\text{NOI}}{\text{property operating revenue}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| NOI | currency | Net operating income. |
| Property operating revenue | currency | Total realized revenue. |

## Example

$10.8M NOI on $20.3M revenue: 53.2%. *(Hypothetical figures.)*

## Interpretation

Falls when acquisition, turnover or operating costs rise faster than revenue.

## Financial statement relationship

Ratio within the property P&L.

## Applicable industries

Real estate.

## Common mistakes

- Comparing margins across asset types with very different service levels.

## Limitations

Says nothing about capital.
