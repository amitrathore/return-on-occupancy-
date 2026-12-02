---
title: "Capitalization Rate"
description: "The yield on an asset's value from its NOI; used to translate NOI into value (value = NOI \u00f7 cap rate)."
name: "Capitalization Rate"
abbreviation: "Cap rate"
formula: "\\text{Cap rate} = \\frac{\\text{annual NOI}}{\\text{asset value}}"
formulaText: "Annual NOI / asset value"
inputs:
  - { name: "Annual NOI", unit: "currency", description: "Sustainable net operating income." }
  - { name: "Asset value", unit: "currency", description: "Market value or price." }
unit: "%"
methodologyVersion: "1.0.0"
layer: value
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["capital-intelligence"]
relatedGlossary: ["capitalization-rate", "net-operating-income"]
relatedTools: ["asset-value"]
---
The yield on an asset's value from its NOI; used to translate NOI into value (value = NOI ÷ cap rate).

## Formula

$$
\text{Cap rate} = \frac{\text{annual NOI}}{\text{asset value}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Annual NOI | currency | Sustainable net operating income. |
| Asset value | currency | Market value or price. |

## Example

$2.4M of NOI at a 5% cap rate implies $48M of value.

## Interpretation

A market pricing measure. Asset ROO computed on market value equals the cap rate, which is why ROO uses cost.

## Financial statement relationship

Links operating income to balance-sheet value.

## Applicable industries

Real estate.

## Common mistakes

- Applying a cap rate to one-off or unsustainable NOI.

## Limitations

Market cap rates move with interest rates and investor demand; apply the rate for the asset and date being valued.
