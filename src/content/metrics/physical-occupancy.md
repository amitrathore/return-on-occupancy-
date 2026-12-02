---
title: "Physical Occupancy"
description: "The share of available capacity that was occupied during a period."
name: "Physical Occupancy"
formula: "\\text{Physical Occupancy} = \\frac{\\text{occupied unit-time}}{\\text{available unit-time}}"
formulaText: "Occupied unit-time / available unit-time"
inputs:
  - { name: "Occupied unit-time", unit: "unit-time", description: "Capacity used by occupants in the period, under the industry's stated definition of occupied." }
  - { name: "Available unit-time", unit: "unit-time", description: "Capacity that could be monetized in the period, including units held offline by choice." }
unit: "%"
methodologyVersion: "1.0.0"
layer: occupancy
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["occupancy-intelligence", "economic-occupancy"]
relatedGlossary: ["physical-occupancy", "available-capacity", "unit-time"]
relatedTools: ["vacancy-cost"]
---
The share of available capacity that was occupied during a period.

## Formula

$$
\text{Physical Occupancy} = \frac{\text{occupied unit-time}}{\text{available unit-time}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Occupied unit-time | unit-time | Capacity used by occupants in the period, under the industry's stated definition of occupied. |
| Available unit-time | unit-time | Capacity that could be monetized in the period, including units held offline by choice. |

## Example

A 200-unit property with 180 units occupied for the whole month has 180 ÷ 200 = 90% physical occupancy. *(Hypothetical figures.)*

## Interpretation

Shows how much capacity is filled, not how much it earned. Compare it with Economic Occupancy to see the effect of discounts, concessions and credit loss.

## Financial statement relationship

Drives occupancy revenue on the P&L; the gap to 100% is the source of vacancy loss.

## Applicable industries

All occupancy businesses. Define 'occupied' per industry: leased and in possession (multifamily), room night sold (hospitality), rented (self-storage).

## Common mistakes

- Dividing by a snapshot unit count instead of unit-time when occupancy changed during the period.
- Removing units held offline by choice from the denominator, which hides the cost of that choice.

## Limitations

Says nothing about price achieved or revenue collected.
