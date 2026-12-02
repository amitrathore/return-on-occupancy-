---
title: "Revenue Per Available Unit"
description: "Occupancy revenue earned per unit of available capacity time. In hospitality, RevPAR."
name: "Revenue Per Available Unit"
abbreviation: "RevPAU"
formula: "\\text{RevPAU} = \\frac{\\text{occupancy revenue}}{\\text{available unit-time}}"
formulaText: "Occupancy revenue / available unit-time"
inputs:
  - { name: "Occupancy revenue", unit: "currency", description: "Realized occupancy revenue." }
  - { name: "Available unit-time", unit: "unit-time", description: "Available capacity in the period." }
unit: "currency per unit-time"
methodologyVersion: "1.0.0"
layer: revenue
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["revenue-intelligence"]
relatedGlossary: ["revenue-per-available-unit", "economic-occupancy"]
relatedTools: []
---
Occupancy revenue earned per unit of available capacity time. In hospitality, RevPAR.

## Formula

$$
\text{RevPAU} = \frac{\text{occupancy revenue}}{\text{available unit-time}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Occupancy revenue | currency | Realized occupancy revenue. |
| Available unit-time | unit-time | Available capacity in the period. |

## Example

$20.3M of revenue from 12,000 available unit-months: $1,692 per available unit-month. *(Hypothetical figures.)*

## Interpretation

Equals Economic Occupancy × the reference rate. Combines occupancy and price in one figure.

## Financial statement relationship

Scales directly to the revenue line.

## Applicable industries

All; standard in hospitality as RevPAR.

## Common mistakes

- Dividing by occupied rather than available units.

## Limitations

Excludes ancillary revenue and costs.
