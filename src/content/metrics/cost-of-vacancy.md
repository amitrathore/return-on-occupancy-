---
title: "Cost of Vacancy"
description: "The revenue or contribution lost through unused capacity. Gross vacancy loss values vacancy at the asking rate; lost contribution subtracts avoided costs."
name: "Cost of Vacancy"
formula: "\\text{Lost contribution} = \\text{vacant units} \\times (\\text{asking rate} - \\text{avoidable cost})"
formulaText: "Vacant units \u00d7 (asking rate \u2212 costs avoided while vacant)"
inputs:
  - { name: "Vacant units", unit: "count", description: "Available units not occupied." }
  - { name: "Asking rate", unit: "currency per unit-time", description: "The business's own asking rate." }
  - { name: "Avoidable cost", unit: "currency per unit-time", description: "Variable costs not incurred while a unit is empty." }
unit: "currency per period"
methodologyVersion: "1.0.0"
layer: occupancy
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["occupancy-intelligence"]
relatedGlossary: ["cost-of-vacancy", "time-to-occupancy"]
relatedTools: ["vacancy-cost"]
---
The revenue or contribution lost through unused capacity. Gross vacancy loss values vacancy at the asking rate; lost contribution subtracts avoided costs.

## Formula

$$
\text{Lost contribution} = \text{vacant units} \times (\text{asking rate} - \text{avoidable cost})
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Vacant units | count | Available units not occupied. |
| Asking rate | currency per unit-time | The business's own asking rate. |
| Avoidable cost | currency per unit-time | Variable costs not incurred while a unit is empty. |

## Example

20 vacant apartments at $1,800 a month: $36,000 gross; with $150 avoided cost per unit, $33,000 lost contribution per month. *(Hypothetical figures.)*

## Interpretation

A theoretical opportunity, not recoverable profit: realistic demand, concessions and acquisition cost reduce what can be captured.

## Financial statement relationship

Reduces revenue and operating profit; consumes the return on capital already committed.

## Applicable industries

All.

## Common mistakes

- Treating gross vacancy loss as recoverable profit.

## Limitations

Assumes vacant units could be filled at the asking rate.
