---
title: "Capacity Yield"
description: "Potential revenue bought per dollar of invested capital. One of the three factors of Return on Occupancy."
name: "Capacity Yield"
formula: "\\text{Capacity Yield} = \\frac{\\text{potential revenue}}{\\text{average invested capital}}"
formulaText: "Potential revenue / average invested capital"
inputs:
  - { name: "Potential revenue", unit: "currency", description: "Available unit-time \u00d7 asking rate, annual." }
  - { name: "Average invested capital", unit: "currency", description: "Gross undepreciated cost basis (Asset) or net operating invested capital (Enterprise)." }
unit: "%"
methodologyVersion: "1.0.0"
layer: capital
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["capital-intelligence", "return-on-occupancy"]
relatedGlossary: ["capacity-yield", "invested-capital"]
relatedTools: ["roo-calculator", "capital-productivity"]
---
Potential revenue bought per dollar of invested capital. One of the three factors of Return on Occupancy.

## Formula

$$
\text{Capacity Yield} = \frac{\text{potential revenue}}{\text{average invested capital}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Potential revenue | currency | Available unit-time × asking rate, annual. |
| Average invested capital | currency | Gross undepreciated cost basis (Asset) or net operating invested capital (Enterprise). |

## Example

$21.6M potential revenue on $180M of capital: 12.0%. *(Hypothetical figures.)*

## Interpretation

Driven by what was paid for capacity relative to what it can command. Above 100% signals a capital-light business.

## Financial statement relationship

Connects the balance sheet (capital) to revenue potential.

## Applicable industries

All; equals 1 ÷ gross rent multiplier on potential rent at cost.

## Common mistakes

- Measuring capital at market value, which makes ROO collapse to the cap rate.

## Limitations

Not meaningful when capital is zero or negative.
