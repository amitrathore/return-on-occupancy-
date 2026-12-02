---
title: "Economic Occupancy"
description: "The share of capacity's earning potential, at the business's own asking rate, that was actually realized. One of the three factors of Return on Occupancy."
name: "Economic Occupancy"
abbreviation: "EO"
formula: "\\text{Economic Occupancy} = \\frac{\\text{realized occupancy revenue}}{\\text{potential revenue at the asking rate}}"
formulaText: "Realized occupancy revenue / potential revenue"
inputs:
  - { name: "Realized occupancy revenue", unit: "currency", description: "Occupancy revenue after vacancy, discounts, concessions and credit loss." }
  - { name: "Potential revenue", unit: "currency", description: "Available unit-time \u00d7 the business's own asking rate." }
unit: "%"
methodologyVersion: "1.0.0"
layer: occupancy
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["economic-occupancy", "return-on-occupancy"]
relatedGlossary: ["economic-occupancy", "gross-potential-revenue", "rate-realization", "credit-realization"]
relatedTools: ["roo-calculator"]
---
The share of capacity's earning potential, at the business's own asking rate, that was actually realized. One of the three factors of Return on Occupancy.

## Formula

$$
\text{Economic Occupancy} = \frac{\text{realized occupancy revenue}}{\text{potential revenue at the asking rate}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Realized occupancy revenue | currency | Occupancy revenue after vacancy, discounts, concessions and credit loss. |
| Potential revenue | currency | Available unit-time × the business's own asking rate. |

## Example

Potential revenue $21.6M, realized occupancy revenue $20.3M: Economic Occupancy is 94.0%. *(Hypothetical figures.)*

## Interpretation

Equals Physical Occupancy × Rate Realization × Credit Realization. Can exceed 100% when achieved rates are above the asking rate.

## Financial statement relationship

Bridges potential revenue to the revenue line of the P&L.

## Applicable industries

All. Matches established economic occupancy in multifamily and self-storage; in hospitality it equals RevPAR ÷ reference rate.

## Common mistakes

- Including ancillary revenue, which mixes capacity monetization with other income.
- Lowering the asking rate to flatter the ratio without disclosing the reference rate.

## Limitations

Depends on the reference rate chosen; always disclose it.
