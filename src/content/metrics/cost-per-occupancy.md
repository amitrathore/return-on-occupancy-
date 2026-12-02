---
title: "Cost Per Occupancy"
description: "The cost of securing each new occupancy agreement."
name: "Cost Per Occupancy"
abbreviation: "CPO"
formula: "\\text{CPO} = \\frac{\\text{attributable acquisition cost}}{\\text{new occupancy agreements}}"
formulaText: "Attributable acquisition cost / new occupancy agreements"
inputs:
  - { name: "Attributable acquisition cost", unit: "currency", description: "Marketing, agency and technology fees (direct), plus sales, leasing and other costs (fully loaded)." }
  - { name: "New occupancy agreements", unit: "count", description: "Bookings, leases, occupants or contracts secured in the period." }
unit: "currency per agreement"
methodologyVersion: "1.0.0"
layer: demand
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["demand-intelligence"]
relatedGlossary: ["cost-per-occupancy", "acquisition-cost"]
relatedTools: ["cost-per-occupancy"]
---
The cost of securing each new occupancy agreement.

## Formula

$$
\text{CPO} = \frac{\text{attributable acquisition cost}}{\text{new occupancy agreements}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Attributable acquisition cost | currency | Marketing, agency and technology fees (direct), plus sales, leasing and other costs (fully loaded). |
| New occupancy agreements | count | Bookings, leases, occupants or contracts secured in the period. |

## Example

$18,000 of acquisition cost for 30 new contracts: CPO is $600. *(Hypothetical figures.)*

## Interpretation

Report both direct and fully loaded CPO. Judge it against the occupant's lifetime contribution, not in isolation.

## Financial statement relationship

Acquisition costs reduce operating profit and therefore Margin.

## Applicable industries

All. Called Cost Per Lease in leasing businesses.

## Common mistakes

- Comparing direct CPO in one business with fully loaded CPO in another.
- Counting acquisition cost again inside lifetime contribution.

## Limitations

Attribution to a period is approximate for long sales cycles.
