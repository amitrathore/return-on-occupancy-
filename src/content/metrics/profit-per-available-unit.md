---
title: "Profit Per Available Unit"
description: "Operating profit generated per unit of available capacity time."
name: "Profit Per Available Unit"
formula: "\\text{Profit per available unit} = \\frac{\\text{operating profit}}{\\text{available unit-time}}"
formulaText: "Defined operating profit / available unit-time"
inputs:
  - { name: "Operating profit", unit: "currency", description: "NOI or another defined operating profit." }
  - { name: "Available unit-time", unit: "unit-time", description: "Available capacity in the period." }
unit: "currency per unit-time"
methodologyVersion: "1.0.0"
layer: profitability
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["financial-intelligence"]
relatedGlossary: ["net-operating-income"]
relatedTools: []
---
Operating profit generated per unit of available capacity time.

## Formula

$$
\text{Profit per available unit} = \frac{\text{operating profit}}{\text{available unit-time}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Operating profit | currency | NOI or another defined operating profit. |
| Available unit-time | unit-time | Available capacity in the period. |

## Example

$10.8M of NOI from 12,000 available unit-months: $900 per available unit-month. *(Hypothetical figures.)*

## Interpretation

Captures occupancy, price and cost together; useful for comparing assets of different sizes.

## Financial statement relationship

Links capacity to operating profit.

## Applicable industries

All.

## Common mistakes

- Mixing NOI and EBITDA across compared assets.

## Limitations

Ignores capital intensity; see Return on Occupancy.
