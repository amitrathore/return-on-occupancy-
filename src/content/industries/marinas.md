---
title: "Marinas"
description: "Return on Occupancy applied to marinas: slip-months, seasonal and annual contracts, slip-size mix and ancillary revenue from fuel, storage and service."
name: "Marinas"
capacityUnit: "Boat slip / linear foot of berth"
timeDimension: "Day / month / season"
primaryLevers: ["Seasonal occupancy", "Annual contracts", "Slip-size mix", "Ancillary services"]
order: 9
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["revenue-intelligence", "demand-intelligence", "economic-occupancy"]
relatedGlossary: ["economic-occupancy", "unit-time", "physical-occupancy"]
relatedMetrics: ["economic-occupancy", "physical-occupancy", "revenue-per-available-unit", "return-on-occupancy"]
relatedTools: ["financial-simulator", "roo-calculator", "optimal-occupancy"]
relatedChapters: ["the-occupiable-unit", "the-economics-of-demand", "the-occupancy-equation"]
---
A marina sells time on a scarce waterfront: berths that cannot be built again once the shoreline is developed. Demand is seasonal, boats are getting larger, and a large share of profit comes from services sold to the people who occupy the slips.

## Occupiable capacity

The occupiable unit is the **slip**, and because boats vary so much in length, many marinas price and measure capacity in **linear feet of berth**. Capacity is measured in slip-months or foot-months over the whole year, including the off-season. Potential revenue uses the marina's own asking rate for each slip size in each season, so a slip empty in winter is visible as vacancy rather than disappearing from the denominator.

## Seasonality and contract mix

Marinas sell the same capacity three ways: **annual contracts**, **seasonal contracts** and **transient nights**. Annual contracts trade a lower rate for certainty and fill the off-season; transient nights earn the highest rate but only in peak weeks. Economic Occupancy measures the blend, so it shows directly whether shifting slips from transient to annual raises or lowers revenue per available slip.

Slip-size mix matters as much as price. A marina designed for 30-foot boats can be physically full and economically weak if demand has moved to 45-foot boats that need larger slips.

## Ancillary revenue

Fuel, dry storage, haul-out, repair and the ship's store can add a fifth or more to slip revenue. ROO keeps this in the separate ancillary factor, so a marina can see whether it earns its return from occupancy or from services sold to occupants.

## Worked example

A 400-slip marina with an average asking rate of $650 a slip-month and $28 million of capital at cost. Year-round physical occupancy is 82%, rate realization 96% and credit realization 99%.

| Line | Value |
|---|---|
| Potential revenue (400 × $650 × 12) | $3,120,000 |
| Slip revenue (Economic Occupancy 82% × 96% × 99% = 77.9%) | $2,431,503 |
| Fuel, storage, service and store, net | $520,000 |
| Operating expenses, including management | $1,500,000 |
| **NOI** | **$1,451,503** |

$$
49.2\% \times 77.9\% \times 1.214 \times 11.14\% = 5.18\%\ \text{Asset ROO}
$$

## Where intelligence creates value

- Pricing slips by length, season and waterfront position, and filling shoulder months with seasonal contracts.
- Reconfiguring docks toward the slip sizes demand is moving to.
- Measuring ancillary contribution per occupied slip, not only in total.

## Limitations

Weather, storms and water levels can take capacity offline for reasons outside management's control. Environmental permits and public-access obligations constrain both pricing and expansion.
