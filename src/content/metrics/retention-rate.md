---
title: "Retention Rate"
description: "The share of eligible occupants who stay or renew. Churn rate is its complement."
name: "Retention Rate"
formula: "\\text{Retention Rate} = \\frac{\\text{retained eligible occupants}}{\\text{eligible occupants}}"
formulaText: "Retained eligible occupants / eligible occupants"
inputs:
  - { name: "Retained eligible occupants", unit: "count", description: "Occupants eligible to leave or renew who stayed." }
  - { name: "Eligible occupants", unit: "count", description: "Occupants whose term ended or who could leave in the period." }
unit: "%"
methodologyVersion: "1.0.0"
layer: retention
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["retention-intelligence"]
relatedGlossary: ["retention-rate"]
relatedTools: ["retention"]
---
The share of eligible occupants who stay or renew. Churn rate is its complement.

## Formula

$$
\text{Retention Rate} = \frac{\text{retained eligible occupants}}{\text{eligible occupants}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Retained eligible occupants | count | Occupants eligible to leave or renew who stayed. |
| Eligible occupants | count | Occupants whose term ended or who could leave in the period. |

## Example

Of 120 leases expiring in a quarter, 66 renew: retention is 55%, churn 45%. *(Hypothetical figures.)*

## Interpretation

Each retained occupant avoids acquisition cost, turnover cost and vacancy.

## Financial statement relationship

Reduces turnover and acquisition costs; supports revenue continuity.

## Applicable industries

All with renewable agreements.

## Common mistakes

- Using all occupants rather than eligible occupants as the denominator.

## Limitations

Does not show whether retained occupants renewed at good rates.
