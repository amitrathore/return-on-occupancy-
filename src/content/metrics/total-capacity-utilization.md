---
title: "Total Capacity Utilization"
description: "The share of all controlled capacity, including unavailable inventory, that was occupied."
name: "Total Capacity Utilization"
formula: "\\text{Total Capacity Utilization} = \\frac{\\text{occupied unit-time}}{\\text{total unit-time}}"
formulaText: "Occupied unit-time / total unit-time"
inputs:
  - { name: "Occupied unit-time", unit: "unit-time", description: "Capacity used by occupants." }
  - { name: "Total unit-time", unit: "unit-time", description: "All controlled capacity, including unavailable inventory." }
unit: "%"
methodologyVersion: "1.0.0"
layer: occupancy
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["occupancy-intelligence", "occupiable-unit"]
relatedGlossary: ["available-capacity", "unit-time"]
relatedTools: []
---
The share of all controlled capacity, including unavailable inventory, that was occupied.

## Formula

$$
\text{Total Capacity Utilization} = \frac{\text{occupied unit-time}}{\text{total unit-time}}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Occupied unit-time | unit-time | Capacity used by occupants. |
| Total unit-time | unit-time | All controlled capacity, including unavailable inventory. |

## Example

220 controlled units, 10 out of service, 180 occupied all month: 180 ÷ 220 = 81.8%. *(Hypothetical figures.)*

## Interpretation

Lower than physical occupancy whenever capacity is unavailable; the gap measures the cost of out-of-service inventory.

## Financial statement relationship

Relates occupancy revenue to all capital-bearing capacity on the balance sheet.

## Applicable industries

All, especially those with renovation programmes or out-of-service inventory.

## Common mistakes

- Reporting physical occupancy alone when significant inventory is unavailable.

## Limitations

Does not distinguish controllable from uncontrollable unavailability.
