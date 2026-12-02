---
title: "Revenue Per Occupied Unit"
description: "Average revenue earned per unit of occupied capacity time. In hospitality, average daily rate."
name: "Revenue Per Occupied Unit"
formula: "\\text{Revenue per occupied unit} = \\frac{\\text{occupancy revenue}}{\\text{occupied unit-time}}"
formulaText: "Occupancy revenue / occupied unit-time"
inputs:
  - { name: "Occupancy revenue", unit: "currency", description: "Realized occupancy revenue." }
  - { name: "Occupied unit-time", unit: "unit-time", description: "Capacity used by occupants." }
unit: "currency per unit-time"
methodologyVersion: "1.0.0"
layer: revenue
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["revenue-intelligence"]
relatedGlossary: ["average-daily-rate"]
relatedTools: []
---
Average revenue earned per unit of occupied capacity time. In hospitality, average daily rate.

## Formula

$$
\text{Revenue per occupied unit} = \frac{\text{occupancy revenue}}{\text{occupied unit-time}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Occupancy revenue | currency | Realized occupancy revenue. |
| Occupied unit-time | unit-time | Capacity used by occupants. |

## Example

$20.3M from 11,460 occupied unit-months: $1,771 per occupied unit-month. *(Hypothetical figures.)*

## Interpretation

Rising rate with falling occupancy can still lower total revenue; read it with Physical Occupancy.

## Financial statement relationship

Determines revenue per occupied unit on the P&L.

## Applicable industries

All; ADR in hospitality.

## Common mistakes

- Comparing across periods without adjusting for unit mix.

## Limitations

Ignores vacant capacity.
