---
title: "Return on Invested Capital"
description: "After-tax operating return on the capital invested in a business. Enterprise ROO equals ROIC on the same basis."
name: "Return on Invested Capital"
abbreviation: "ROIC"
formula: "\\text{ROIC} = \\frac{\\text{NOPAT}}{\\text{average invested capital}}"
formulaText: "NOPAT / average invested capital"
inputs:
  - { name: "NOPAT", unit: "currency", description: "EBIT \u00d7 (1 \u2212 operating tax rate)." }
  - { name: "Average invested capital", unit: "currency", description: "Net operating invested capital." }
unit: "%"
methodologyVersion: "1.0.0"
layer: capital
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["capital-intelligence"]
relatedGlossary: ["net-operating-profit-after-tax", "invested-capital"]
relatedTools: ["roo-calculator", "capital-productivity"]
---
After-tax operating return on the capital invested in a business. Enterprise ROO equals ROIC on the same basis.

## Formula

$$
\text{ROIC} = \frac{\text{NOPAT}}{\text{average invested capital}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| NOPAT | currency | EBIT × (1 − operating tax rate). |
| Average invested capital | currency | Net operating invested capital. |

## Example

$500,000 NOPAT on $10M average invested capital: 5%. *(Hypothetical figures.)*

## Interpretation

Compare with the weighted average cost of capital to judge value creation.

## Financial statement relationship

P&L (NOPAT) over balance sheet (invested capital).

## Applicable industries

Operating companies.

## Common mistakes

- Inconsistent treatment of leases and goodwill in invested capital.

## Limitations

Accounting choices affect comparability.
