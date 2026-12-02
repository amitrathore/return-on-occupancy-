---
title: "Return on Occupancy"
description: "The financial productivity of capacity: return on the capital committed to it, decomposed into Margin, Economic Occupancy and Capacity Yield."
name: "Return on Occupancy"
abbreviation: "ROO"
formula: "\\text{ROO} = \\frac{R}{IC} = \\text{Margin} \\times \\text{Economic Occupancy} \\times \\text{Capacity Yield}"
formulaText: "Return / average invested capital = Margin \u00d7 Economic Occupancy \u00d7 Capacity Yield"
inputs:
  - { name: "Return R", unit: "currency", description: "NOI (Asset lens) or NOPAT (Enterprise lens), annual." }
  - { name: "Average invested capital IC", unit: "currency", description: "Gross undepreciated cost (Asset) or net operating invested capital (Enterprise)." }
unit: "%"
methodologyVersion: "1.0.0"
layer: capital
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["return-on-occupancy", "capital-intelligence"]
relatedGlossary: ["return-on-occupancy", "margin", "economic-occupancy", "capacity-yield"]
relatedTools: ["roo-calculator"]
---
The financial productivity of capacity: return on the capital committed to it, decomposed into Margin, Economic Occupancy and Capacity Yield.

## Formula

$$
\text{ROO} = \frac{R}{IC} = \text{Margin} \times \text{Economic Occupancy} \times \text{Capacity Yield}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Return R | currency | NOI (Asset lens) or NOPAT (Enterprise lens), annual. |
| Average invested capital IC | currency | Gross undepreciated cost (Asset) or net operating invested capital (Enterprise). |

## Example

53.2% × 94.0% × 12.0% = 6.00% Asset ROO on a $180M portfolio earning $10.8M of NOI. *(Hypothetical figures.)*

## Interpretation

Shows which lever moved: cost discipline, monetization of capacity, or capital efficiency.

## Financial statement relationship

Connects the P&L (return) to the balance sheet (capital).

## Applicable industries

All occupancy businesses.

## Common mistakes

- Mixing an Asset numerator with an Enterprise denominator.
- Using market value as capital.

## Limitations

Unlevered and risk-neutral; not a GAAP or IFRS measure.
