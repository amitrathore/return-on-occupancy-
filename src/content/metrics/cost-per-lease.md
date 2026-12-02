---
title: "Cost Per Lease"
description: "Cost Per Occupancy applied to leasing: the cost of each new signed lease."
name: "Cost Per Lease"
abbreviation: "CPL"
formula: "\\text{CPL} = \\frac{\\text{attributable acquisition cost}}{\\text{new leases}}"
formulaText: "Attributable acquisition cost / new leases"
inputs:
  - { name: "Attributable acquisition cost", unit: "currency", description: "Marketing, leasing and related costs for the period." }
  - { name: "New leases", unit: "count", description: "Leases signed in the period." }
unit: "currency per lease"
methodologyVersion: "1.0.0"
layer: demand
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["demand-intelligence"]
relatedGlossary: ["cost-per-lease", "cost-per-occupancy"]
relatedTools: ["cost-per-occupancy"]
---
Cost Per Occupancy applied to leasing: the cost of each new signed lease.

## Formula

$$
\text{CPL} = \frac{\text{attributable acquisition cost}}{\text{new leases}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Attributable acquisition cost | currency | Marketing, leasing and related costs for the period. |
| New leases | count | Leases signed in the period. |

## Example

$45,000 of leasing cost for 60 new leases: CPL is $750. *(Hypothetical figures.)*

## Interpretation

Most useful alongside lease duration and renewal rates, which determine how often the cost recurs.

## Financial statement relationship

A component of operating expenses that reduces NOI.

## Applicable industries

Multifamily, build-to-rent, student housing, commercial leasing.

## Common mistakes

- Excluding leasing staff time from fully loaded CPL.

## Limitations

Does not capture lease quality.
