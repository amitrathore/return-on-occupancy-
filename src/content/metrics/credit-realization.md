---
title: "Credit Realization"
description: "The share of billed occupancy revenue retained after bad debt and credit loss."
name: "Credit Realization"
formula: "\\text{Credit Realization} = \\frac{\\text{collected occupancy revenue}}{\\text{billed occupancy revenue}}"
formulaText: "Collected revenue / billed revenue"
inputs:
  - { name: "Collected revenue", unit: "currency", description: "Billed revenue net of bad debt and credit loss." }
  - { name: "Billed revenue", unit: "currency", description: "Occupancy revenue billed in the period." }
unit: "%"
methodologyVersion: "1.0.0"
layer: revenue
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["financial-intelligence", "economic-occupancy"]
relatedGlossary: ["credit-realization"]
relatedTools: []
---
The share of billed occupancy revenue retained after bad debt and credit loss.

## Formula

$$
\text{Credit Realization} = \frac{\text{collected occupancy revenue}}{\text{billed occupancy revenue}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Collected revenue | currency | Billed revenue net of bad debt and credit loss. |
| Billed revenue | currency | Occupancy revenue billed in the period. |

## Example

Billed $20.21M, credit loss $0.12M: Credit Realization is 99.4%. *(Hypothetical figures.)*

## Interpretation

Low values point to collections or screening problems rather than occupancy or pricing.

## Financial statement relationship

Links revenue on the P&L to cash and receivables on the balance sheet.

## Applicable industries

All with billing after occupancy begins; most relevant in residential, storage and commercial leasing.

## Common mistakes

- Measuring it on a cash basis in one period and accrual in another.

## Limitations

Timing of write-offs can distort short periods.
