---
title: "Cold storage"
description: "Return on Occupancy applied to temperature-controlled warehousing: pallet positions, storage and handling revenue, energy costs and throughput."
name: "Cold storage"
capacityUnit: "Pallet position"
timeDimension: "Day / month"
primaryLevers: ["Pallet occupancy", "Storage rates", "Handling and services", "Energy and labor"]
order: 11
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["capital-intelligence", "revenue-intelligence", "economic-occupancy"]
relatedGlossary: ["economic-occupancy", "unit-time", "capacity-yield"]
relatedMetrics: ["economic-occupancy", "physical-occupancy", "capacity-yield", "return-on-occupancy"]
relatedTools: ["financial-simulator", "roo-calculator", "capital-productivity"]
relatedChapters: ["the-occupiable-unit", "flexible-spaces-and-infrastructure", "the-occupancy-equation"]
---
Cold storage is the occupancy business closest to infrastructure: expensive, specialized capacity that must run at temperature whether it is full or not, serving food, pharmaceutical and logistics customers with seasonal peaks.

## Occupiable capacity

The occupiable unit is the **pallet position**, measured in pallet-days or pallet-months. Potential revenue uses the warehouse's own asking storage rate per position. Customers increasingly reserve capacity under **committed-space contracts**, which pay for positions whether or not they are filled; those positions count as occupied in Economic Occupancy because the revenue is earned.

## Storage and handling

Cold storage earns two kinds of revenue: **storage**, the sale of capacity over time, and **handling**, the work of receiving, moving, blast-freezing and shipping pallets. Handling can be as large as storage. ROO keeps handling in the ancillary factor, which shows whether a facility earns its return from occupancy or from throughput, and why the two are managed differently: storage rewards long dwell time, handling rewards turns.

## Energy and labor

Refrigeration is the largest fixed cost and barely changes with occupancy, so Margin rises steeply as positions fill. Labor follows handling volume. A facility that is full of slow-moving pallets and one that is half-full of fast-moving pallets can earn the same revenue with very different margins.

## Worked example

A 25,000-position facility with an asking storage rate of $22 a pallet-month and $55 million of capital at cost. Physical occupancy is 85%, rate realization 98% and credit realization 99.5%.

| Line | Value |
|---|---|
| Potential revenue (25,000 × $22 × 12) | $6,600,000 |
| Storage revenue (Economic Occupancy 85% × 98% × 99.5% = 82.9%) | $5,470,311 |
| Handling, blast freezing and services | $4,600,000 |
| Operating expenses, including management | $6,600,000 |
| **NOI** | **$3,470,311** |

$$
34.5\% \times 82.9\% \times 1.841 \times 12.00\% = 6.31\%\ \text{Asset ROO}
$$

The ancillary factor of 1.841 shows that most of this facility's revenue comes from handling, which is why Margin is lower than in storage businesses that sell only space.

## Where intelligence creates value

- Pricing committed space against seasonal peaks such as harvest and holiday inventory.
- Matching customer dwell times and handling volumes to the facility's labor and dock capacity.
- Managing energy use against occupancy and time-of-day power prices.

## Limitations

Food safety and pharmaceutical regulations constrain how capacity can be used and switched between customers. Energy prices can move costs faster than contracts can be repriced.
