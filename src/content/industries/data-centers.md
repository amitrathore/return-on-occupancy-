---
title: "Data centers"
description: "Return on Occupancy applied to data centers: power as the binding unit of capacity, contracted kilowatts, long commitments, pass-through energy and capital intensity."
name: "Data centers"
capacityUnit: "Kilowatt of critical power / rack"
timeDimension: "Month / year"
primaryLevers: ["Contracted capacity", "Pricing per kW", "Energy costs", "Capital per MW"]
order: 8
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["capital-intelligence", "occupancy-intelligence", "economic-occupancy"]
relatedGlossary: ["contractual-occupancy", "capacity-yield", "unit-time"]
relatedMetrics: ["capacity-yield", "economic-occupancy", "return-on-occupancy", "return-on-invested-capital"]
relatedTools: ["financial-simulator", "roo-calculator", "capital-productivity"]
relatedChapters: ["capital-productivity", "the-occupancy-balance-sheet"]
---

Data centers are occupancy businesses where the binding constraint is not floor space but **power**. Customers lease capacity measured in kilowatts of critical power, delivered through racks, cages and suites, on contracts that often run for years. The capital required per unit of capacity is very high, so Capacity Yield and capital discipline dominate the economics.

## Occupiable capacity

The occupiable unit is a **kilowatt of critical IT power**, measured in kW-months, with racks and space as secondary units. Potential revenue uses list pricing per kW by product and density. A facility can run out of power long before it runs out of floor space, so occupancy measured in square feet can be badly misleading.

## Contracted and utilized capacity

Customers contract for power capacity but may draw only part of it. **Contracted capacity** drives revenue; **utilized power** drives energy cost and cooling load. Both must be tracked: low utilization of contracted capacity can signal future downsizing, while high utilization signals expansion demand.

## Pricing, commitments and pass-through energy

Large customers negotiate discounts for scale and term, which reduce **Rate Realization** but secure long-duration occupancy. Energy is frequently billed as a pass-through at or near cost. To keep the occupancy equation clean, pass-through energy revenue and its matching cost are excluded from both revenue and expenses; cross-connects, remote hands and other services are ancillary revenue.

## Capital intensity

Building data center capacity costs millions of dollars per megawatt. Capacity Yield is therefore set largely at construction: the cost per MW, the design density, and how quickly the facility is leased up. Phased construction, which adds capacity in modules as demand materializes, is the industry's main tool for keeping capital productive.

## Worked example

A 6 MW facility with list pricing of $160 per kW per month and $72 million of capital at cost ($12 million per MW). 85% of capacity is contracted, rate realization is 95% after negotiated discounts, and credit realization is 99.5%. Energy is passed through at cost and excluded.

| Line | Value |
|---|---|
| Potential revenue (6,000 kW × $160 × 12) | $11,520,000 |
| Colocation revenue (Economic Occupancy 80.3%) | $9,255,888 |
| Cross-connects and services | $600,000 |
| Operating expenses, excluding pass-through energy | $2,900,000 |
| **NOI** | **$6,955,888** |

$$
70.6\% \times 80.3\% \times 1.065 \times 16.0\% = 9.66\%\ \text{Asset ROO}
$$

High Margin and solid Capacity Yield offset the capacity still being leased up. As the remaining 15% of power is contracted, almost all of the additional revenue reaches NOI.

## Where intelligence creates value

- Forecasting demand by customer and density to time each construction phase.
- Pricing by power density and term against the capital each kilowatt requires.
- Monitoring utilization of contracted power to anticipate expansions and contractions.
- Managing energy procurement and cooling efficiency, which drive the costs that are not passed through.
