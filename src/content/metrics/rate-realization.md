---
title: "Rate Realization"
description: "The price achieved on occupied capacity relative to the business's own asking rate."
name: "Rate Realization"
formula: "\\text{Rate Realization} = \\frac{\\text{billed occupancy revenue}}{\\text{occupied unit-time} \\times \\text{asking rate}}"
formulaText: "Billed revenue / (occupied unit-time \u00d7 asking rate)"
inputs:
  - { name: "Billed occupancy revenue", unit: "currency", description: "Revenue billed after discounts and concessions." }
  - { name: "Occupied unit-time \u00d7 asking rate", unit: "currency", description: "What occupied capacity would have earned at the asking rate." }
unit: "%"
methodologyVersion: "1.0.0"
layer: revenue
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["revenue-intelligence", "economic-occupancy"]
relatedGlossary: ["rate-realization", "average-daily-rate"]
relatedTools: []
---
The price achieved on occupied capacity relative to the business's own asking rate.

## Formula

$$
\text{Rate Realization} = \frac{\text{billed occupancy revenue}}{\text{occupied unit-time} \times \text{asking rate}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Billed occupancy revenue | currency | Revenue billed after discounts and concessions. |
| Occupied unit-time × asking rate | currency | What occupied capacity would have earned at the asking rate. |

## Example

Occupied capacity worth $20.42M at asking rates was billed $20.21M: Rate Realization is 99.0%. *(Hypothetical figures.)*

## Interpretation

Below 100% indicates discounts, concessions or loss-to-lease; above 100% indicates premiums or rates above asking.

## Financial statement relationship

Determines how occupancy translates into revenue on the P&L.

## Applicable industries

All. Particularly important where concessions are common (multifamily) or rates are dynamic (hospitality).

## Common mistakes

- Ignoring free-rent periods amortized across a lease.

## Limitations

Sensitive to how the asking rate is set.
