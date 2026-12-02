---
title: "Hospitality"
description: "Return on Occupancy applied to hotels: room nights, ADR, RevPAR, distribution cost and why discounting to fill rooms can lower returns."
name: "Hospitality"
capacityUnit: "Room"
timeDimension: "Night"
primaryLevers: ["Average daily rate", "RevPAR", "Demand", "Distribution cost"]
order: 2
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["revenue-intelligence", "demand-intelligence", "economic-occupancy"]
relatedGlossary: ["average-daily-rate", "revenue-per-available-unit", "economic-occupancy"]
relatedMetrics: ["revenue-per-available-unit", "revenue-per-occupied-unit", "economic-occupancy", "cost-per-occupancy", "return-on-occupancy"]
relatedTools: ["roo-calculator", "optimal-occupancy", "cost-per-occupancy"]
relatedChapters: ["the-economics-of-vacancy", "the-occupancy-equation"]
---
Hotels sell the most perishable capacity of any occupancy business: a room night that is not sold tonight is gone by morning. That is why hospitality developed revenue management, and why it is the clearest illustration of the trade-off between price and utilization.

## Occupiable capacity

The occupiable unit is the **room**, and capacity is measured in **room nights**. For potential revenue, the reference rate should be the hotel's own **best available rate (BAR)** for each night, averaged over the period, because published rack rates are often fictional.

## Occupancy, ADR and RevPAR

Hospitality's standard measures map directly onto the occupancy equation:

- **Occupancy** = room nights sold ÷ room nights available (Physical Occupancy).
- **ADR** = room revenue ÷ room nights sold = Rate Realization × reference rate.
- **RevPAR** = room revenue ÷ room nights available = Economic Occupancy × reference rate.

So RevPAR is Economic Occupancy expressed in currency. What Return on Occupancy adds is the connection to margin and capital: a hotel can raise RevPAR by buying demand through high-commission channels and still lower its return on capital.

## Demand and distribution

Guest acquisition cost includes online travel agency commissions, global distribution system fees, loyalty costs and marketing. These vary greatly by channel, so Cost Per Occupancy should be measured per booking and by channel.

## Why discounting to fill rooms can lose money

Discounts apply to every room sold at that rate, not only the marginal ones. Below a certain price, each extra occupied room adds less contribution than the revenue given up on rooms that would have sold anyway. The [Optimal Occupancy Simulator](/tools/optimal-occupancy) shows this with a hypothetical demand curve: in the default example, profit peaks at about 72% occupancy, not 95%.

## Illustrative example

*Hypothetical.* A 150-room hotel with an average BAR of $180, 74% occupancy at an ADR of $165, and $33 million of capital at cost.

| Line | Value |
|---|---|
| Potential room revenue (150 × 365 × $180) | $9,855,000 |
| Room revenue (RevPAR $122.10) | $6,684,975 |
| Food, beverage and other revenue | $1,250,000 |
| Operating expenses, including management fee | $5,350,000 |
| **NOI** | **$2,584,975** |

$$
32.6\% \times 67.8\% \times 1.187 \times 29.9\% = 7.83\%\ \text{Asset ROO}
$$

Hotels combine low Economic Occupancy (nightly vacancy and discounting) and low Margin (labour-intensive service) with high Capacity Yield (each dollar of capital buys a lot of nightly revenue potential). The decomposition shows that very different industries can reach similar returns through different factors.

## Where intelligence creates value

- Forecasting demand by night and segment, and setting rates and restrictions against contribution, not occupancy.
- Shifting bookings to lower-cost channels where conversion allows.
- Evaluating group business by total contribution, including displaced transient demand.

## Limitations

Hotel economics depend heavily on the operating model. An owner, a franchisee and a third-party management company have different revenue, cost and capital structures. Management companies are capital-light, so for them ROO is often not meaningful and return on revenue potential is the better measure.
