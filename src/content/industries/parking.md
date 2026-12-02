---
title: "Parking"
description: "Return on Occupancy applied to parking: space-days, monthly and transient demand, time-of-day pricing and the economics of a fixed structure."
name: "Parking"
capacityUnit: "Parking space"
timeDimension: "Hour / day / month"
primaryLevers: ["Time-of-day pricing", "Monthly vs transient mix", "Utilization", "Enforcement and collection"]
order: 10
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["demand-intelligence", "revenue-intelligence", "economic-occupancy"]
relatedGlossary: ["unit-time", "economic-occupancy", "physical-occupancy", "rate-realization"]
relatedMetrics: ["economic-occupancy", "physical-occupancy", "total-capacity-utilization", "revenue-per-available-unit", "return-on-occupancy"]
relatedTools: ["financial-simulator", "roo-calculator", "optimal-occupancy"]
relatedChapters: ["the-occupiable-unit", "pricing-and-yield", "the-occupancy-equation"]
---
Parking is occupancy at its most granular: capacity sold by the hour, demand that rises and falls through the day, and a structure whose costs barely change whether it is full or empty. It is one of the clearest illustrations that unused time is lost revenue.

## Occupiable capacity

The occupiable unit is the **parking space**, and the natural measure of capacity is **space-hours** or **space-days**. A garage open around the clock has 24 space-hours per space per day whether anyone parks or not. Potential revenue uses the operator's own asking structure; this guide uses the daily maximum rate, so each space-day is priced at the most a parker would pay for a full day.

## Time, not just space

A garage can be full at 10 a.m. and nearly empty at 10 p.m. Physical occupancy measured once a day at peak overstates how much capacity is used; measured over all hours, it shows the evening and weekend capacity that pricing, events and partnerships could sell. **Total capacity utilization** and **Economic Occupancy** across all hours are the honest measures.

## Monthly and transient demand

**Monthly permits** sell certainty at a discount to the daily rate; **transient** parkers pay more per hour but arrive unpredictably. Rate realization captures the blend. Overselling monthly permits, relying on the fact that not every permit holder parks every day, is a deliberate yield decision that ROO makes visible.

## Worked example

A 1,200-space garage with a daily maximum rate of $25 and $50 million of capital at cost. Average utilization across the day is 55%, the monthly-transient mix gives rate realization of 85%, and credit realization is 99%.

| Line | Value |
|---|---|
| Potential revenue (1,200 × $25 × 365) | $10,950,000 |
| Parking revenue (Economic Occupancy 55% × 85% × 99% = 46.3%) | $5,067,934 |
| Advertising, EV charging and other | $90,000 |
| Operating expenses, including management | $1,600,000 |
| **NOI** | **$3,557,934** |

$$
69.0\% \times 46.3\% \times 1.018 \times 21.90\% = 7.12\%\ \text{Asset ROO}
$$

An Economic Occupancy below 50% is normal in parking and is the opportunity: every point of off-peak utilization falls almost entirely to NOI.

## Where intelligence creates value

- Pricing by time of day, day of week and event, and publishing availability to navigation and booking platforms.
- Setting the monthly permit count from measured arrival patterns.
- Reducing revenue leakage through enforcement and automated payment.

## Limitations

Municipal rate controls, zoning and public-access obligations limit pricing in many locations. Long-term demand depends on transport and work patterns outside the operator's control.
