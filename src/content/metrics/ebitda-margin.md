---
title: "EBITDA Margin"
description: "Operating earnings before depreciation and amortization as a share of revenue, at the company level."
name: "EBITDA Margin"
formula: "\\text{EBITDA Margin} = \\frac{\\text{EBITDA}}{\\text{revenue}}"
formulaText: "EBITDA / revenue"
inputs:
  - { name: "EBITDA", unit: "currency", description: "Earnings before interest, tax, depreciation and amortization." }
  - { name: "Revenue", unit: "currency", description: "Total revenue." }
unit: "%"
methodologyVersion: "1.0.0"
layer: profitability
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["financial-intelligence"]
relatedGlossary: ["contribution-margin"]
relatedTools: []
---
Operating earnings before depreciation and amortization as a share of revenue, at the company level.

## Formula

$$
\text{EBITDA Margin} = \frac{\text{EBITDA}}{\text{revenue}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| EBITDA | currency | Earnings before interest, tax, depreciation and amortization. |
| Revenue | currency | Total revenue. |

## Example

$7.2M EBITDA on $24M revenue: 30%. *(Hypothetical figures.)*

## Interpretation

Company-level counterpart to NOI margin; includes corporate overhead.

## Financial statement relationship

Company P&L.

## Applicable industries

Operating companies: hotel operators, storage REITs, coworking.

## Common mistakes

- Treating EBITDA as cash flow.

## Limitations

Ignores capital intensity and lease costs under some accounting treatments.
