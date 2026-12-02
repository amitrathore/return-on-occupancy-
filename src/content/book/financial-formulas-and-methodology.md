---
title: "Financial Formulas and Methodology"
description: "Appendix: the definitions, formulas and conventions behind Return on Occupancy, as used throughout the book and in every tool on this site."
kind: back
authors: [amit-rathore]
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
edition: "0.1"
relatedFramework: ["return-on-occupancy", "economic-occupancy", "occupiable-unit"]
relatedMetrics: ["return-on-occupancy", "economic-occupancy", "capacity-yield"]
relatedTools: ["roo-calculator"]
---

This appendix summarizes the definitions and conventions used throughout the book. They follow version 1.0 of the Return on Occupancy methodology, which governs every calculation and tool on this site.

## Capacity

All capacity is measured in **unit-time**: unit-nights, unit-months, desk-hours, square-foot-years, kilowatt-months.

| Quantity | Definition |
|---|---|
| Total capacity | All controlled unit-time, including unavailable inventory |
| Available capacity (*AU*) | Unit-time that can be monetized; units held offline by choice are included |
| Occupied capacity (*OU*) | Unit-time used by occupants, under the industry's stated definition |
| Reference rate (*r*) | The business's own asking rate per unit-time |
| Potential revenue (*PR*) | Σ available unit-time × reference rate |

## Occupancy

$$
\text{Physical Occupancy} = \frac{OU}{AU}
\qquad
\text{Economic Occupancy} = \frac{RR}{PR}
$$

$$
\text{Economic Occupancy} = \text{Physical Occupancy} \times \text{Rate Realization} \times \text{Credit Realization}
$$

where Rate Realization = billed revenue ÷ (occupied unit-time × reference rate), and Credit Realization = collected revenue ÷ billed revenue. Rate Realization may exceed 100%.

## Return on Occupancy

$$
\text{ROO} = \frac{R}{IC} = \underbrace{\frac{R}{RR}}_{\text{Margin}} \times \underbrace{\frac{RR_{core}}{PR}}_{\text{Economic Occupancy}} \times (1 + a) \times \underbrace{\frac{PR}{IC}}_{\text{Capacity Yield}}
$$

where *RR* is total realized revenue, *RR*<sub>core</sub> is realized occupancy revenue, and *a* is ancillary revenue ÷ occupancy revenue. Without ancillary revenue, (1 + *a*) = 1.

| | Asset ROO (default) | Enterprise ROO |
|---|---|---|
| Return *R* | Net operating income | Net operating profit after tax |
| Capital *IC* | Gross undepreciated cost basis, period average | Net operating invested capital, period average |
| Equivalent | Yield on cost | Return on invested capital |

## Supporting formulas

| Measure | Formula |
|---|---|
| NOI | Property operating revenue − property operating expenses (with a market management fee for self-managed assets) |
| NOPAT | EBIT × (1 − operating tax rate) |
| Average invested capital | (beginning + ending) ÷ 2, or time-weighted for large mid-period changes |
| Incremental ROO | Δ return ÷ Δ invested capital |
| ROO spread | ROO − cost of capital |
| Economic profit | ROO spread × invested capital |
| Return on revenue potential | Return ÷ potential revenue (used when capital is zero or negative) |
| Cost Per Occupancy | Attributable acquisition cost ÷ new occupancy agreements |
| Lost contribution from vacancy | Vacant units × (asking rate − costs avoided while vacant) |
| Replacement cost of an occupant | Acquisition cost + turnover cost + contribution lost during vacancy |
| Asset value | Sustainable annual NOI ÷ capitalization rate |

## Conventions

- **Reference rate:** the business's own asking rate, with its source disclosed; market rate may be shown as a secondary view.
- **Capital basis:** cost, not market value. At market value, Asset ROO equals the capitalization rate.
- **Ancillary revenue:** reported as its own factor, so Economic Occupancy remains a measure of capacity monetization.
- **Capital-light businesses:** where invested capital is zero or negative, ROO is not meaningful and return on revenue potential is reported; where capital is less than one year of potential revenue, ROO is reported with a capital-light warning.
- **Time:** ROO is annual. Shorter periods are annualized on actual calendar days; seasonal businesses use trailing twelve months.
- **Undefined values:** a ratio with a zero denominator is reported as undefined with its reason, never as zero or infinity.

## Status

Return on Occupancy is a financial management framework with a published, versioned definition. It is not a GAAP or IFRS accounting standard.
