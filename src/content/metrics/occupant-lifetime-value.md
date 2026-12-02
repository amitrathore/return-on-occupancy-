---
title: "Occupant Lifetime Value"
description: "The expected cumulative contribution of an occupant over their occupancy, before acquisition cost."
name: "Occupant Lifetime Value"
abbreviation: "LTV"
formula: "\\text{Lifetime contribution} = \\text{monthly contribution} \\times \\text{expected duration}"
formulaText: "Monthly contribution \u00d7 expected duration (months)"
inputs:
  - { name: "Monthly contribution", unit: "currency", description: "Revenue minus variable cost of serving the occupant, excluding acquisition cost." }
  - { name: "Expected duration", unit: "months", description: "Average length of occupancy." }
unit: "currency per occupant"
methodologyVersion: "1.0.0"
layer: retention
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["retention-intelligence"]
relatedGlossary: ["occupant-lifetime-value", "retention-rate"]
relatedTools: ["retention"]
---
The expected cumulative contribution of an occupant over their occupancy, before acquisition cost.

## Formula

$$
\text{Lifetime contribution} = \text{monthly contribution} \times \text{expected duration}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Monthly contribution | currency | Revenue minus variable cost of serving the occupant, excluding acquisition cost. |
| Expected duration | months | Average length of occupancy. |

## Example

$1,080 monthly contribution over 18 months: $19,440; net of a $1,250 acquisition cost, $18,190. *(Hypothetical figures.)*

## Interpretation

Compare with Cost Per Occupancy to judge acquisition spending; longer duration also avoids replacement costs.

## Financial statement relationship

Accumulates in revenue and contribution over the occupancy.

## Applicable industries

All with repeat or long-duration occupancy.

## Common mistakes

- Including acquisition cost in contribution and then subtracting it again.

## Limitations

Undiscounted; averages hide segment differences.
