---
title: "Debt Service Coverage Ratio"
description: "How many times operating cash flow covers scheduled debt payments."
name: "Debt Service Coverage Ratio"
abbreviation: "DSCR"
formula: "\\text{DSCR} = \\frac{\\text{cash available for debt service}}{\\text{debt service}}"
formulaText: "Defined cash available for debt service / debt service"
inputs:
  - { name: "Cash available for debt service", unit: "currency", description: "Usually NOI less required reserves, as defined by the lender." }
  - { name: "Debt service", unit: "currency", description: "Scheduled interest and principal." }
unit: "ratio"
methodologyVersion: "1.0.0"
layer: liquidity
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["financial-intelligence"]
relatedGlossary: ["net-operating-income"]
relatedTools: []
---
How many times operating cash flow covers scheduled debt payments.

## Formula

$$
\text{DSCR} = \frac{\text{cash available for debt service}}{\text{debt service}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Cash available for debt service | currency | Usually NOI less required reserves, as defined by the lender. |
| Debt service | currency | Scheduled interest and principal. |

## Example

$10.2M available for $7.5M of debt service: DSCR of 1.36×. *(Hypothetical figures.)*

## Interpretation

Stable occupancy income supports higher coverage and financing capacity.

## Financial statement relationship

Cash flow relative to financing obligations.

## Applicable industries

Financed real estate and infrastructure.

## Common mistakes

- Using a different definition from the loan agreement.

## Limitations

Definitions vary by lender.
