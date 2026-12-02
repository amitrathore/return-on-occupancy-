---
title: The Occupancy Equation
description: Return on Occupancy as the product of Margin, Economic Occupancy and Capacity Yield, and what the decomposition reveals.
kind: chapter
authors: [amit-rathore]
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
edition: "0.1"
relatedFramework: [return-on-occupancy, economic-occupancy, capital-intelligence]
relatedTools: ["financial-simulator", roo-calculator]
---

The first five chapters described the parts of an occupancy business: capacity measured in unit-time, the cost of vacancy, and the difference between filling capacity and earning from it. This chapter puts the parts together into a single equation that links occupancy to the return on the capital committed to it.

## Return on capital, restated

Every investor in an occupancy business eventually asks the same question: what return are we earning on the capital we have committed? Return on Occupancy, or ROO, answers it directly:

$$
\text{ROO} = \frac{R}{IC}
$$

where *R* is the annual return the business generates and *IC* is the average capital invested in it over the year. For an owner of property, the return is usually net operating income (NOI) and the capital is the cost of the assets. For an operating company, the return is net operating profit after tax (NOPAT) and the capital is net operating invested capital. Both versions are described later in this chapter.

On its own, this is not new. It is the familiar structure of yield on cost or return on invested capital. What Return on Occupancy adds is an explanation of *where the return comes from* in a business that monetizes capacity over time.

## Three factors

Introduce two quantities that every occupancy business has. **Realized revenue** (*RR*) is the occupancy revenue the business actually earned. **Potential revenue** (*PR*) is what its available capacity would have earned if every unit had been occupied for the whole period at the business's own asking rate. Then:

$$
\text{ROO} = \frac{R}{IC} = \frac{R}{RR} \times \frac{RR}{PR} \times \frac{PR}{IC}
$$

or, naming each term:

$$
\text{ROO} = \text{Margin} \times \text{Economic Occupancy} \times \text{Capacity Yield}
$$

The intermediate terms cancel, so the product of the three factors is always exactly equal to return on capital. Nothing has been estimated or approximated. But each factor now isolates a different part of the business.

**Margin** (*R* ÷ *RR*) is the share of every realized dollar of revenue that the business keeps as return. It is driven by operating costs, acquisition costs, turnover costs and cost discipline.

**Economic Occupancy** (*RR* ÷ *PR*) is the share of the capacity's earning potential that the business actually captured. It is driven by vacancy, pricing, concessions, discounts and credit losses.

**Capacity Yield** (*PR* ÷ *IC*) is the amount of earning power each dollar of capital bought. It is driven by what was paid for or spent on the capacity, relative to the revenue it can command.

In plain terms:

> **Return on Occupancy = how much we keep × how much of our potential we capture × how much potential our capital bought.**

## A worked example

Consider a portfolio of 1,000 apartments with an asking rent of $1,800 a month, available all year, with $180 million of capital invested at cost.

Potential revenue is 1,000 × 12 × $1,800 = **$21.6 million**. In the year in question, the portfolio realized $20.3 million of rental revenue and generated $10.8 million of NOI.

| Factor | Calculation | Value |
|---|---|---|
| Margin | 10.8 ÷ 20.3 | 53.2% |
| Economic Occupancy | 20.3 ÷ 21.6 | 94.0% |
| Capacity Yield | 21.6 ÷ 180 | 12.0% |
| **Return on Occupancy** | 10.8 ÷ 180 | **6.00%** |

And indeed, 53.2% × 94.0% × 12.0% = 6.00%.

## What the decomposition reveals

The value of the equation is in how it responds to decisions. Consider three alternatives for the same portfolio.

**Scenario A: buy occupancy.** Management offers a month free on new leases and increases marketing spend substantially. Physical occupancy rises to 99%. But the concessions reduce the rent realized on each occupied unit, and the extra marketing and turnover raise operating costs by $0.6 million. Realized revenue rises to $20.6 million; NOI falls to $10.5 million.

**Scenario B: optimize.** Management improves pricing discipline and invests in retention. Fewer units turn over, vacancy periods shorten and realized rates improve. Realized revenue rises to $21.1 million and operating costs fall slightly; NOI rises to $11.8 million.

**Scenario C: invest.** Management spends $10 million on an amenity program that lifts both asking and achieved rents by 5%, with no change in operating costs. NOI rises to $11.815 million on $190 million of capital.

| Scenario | Margin | Economic Occupancy | Capacity Yield | **ROO** |
|---|---|---|---|---|
| Baseline | 53.2% | 94.0% | 12.0% | **6.00%** |
| A. Buy occupancy | 51.0% | 95.4% | 12.0% | **5.83%** |
| B. Optimize | 55.9% | 97.7% | 12.0% | **6.56%** |
| C. Invest | 55.4% | 94.0% | 11.9% | **6.22%** |

Scenario A is the central argument of this book in a single row. Physical occupancy rose from roughly 95% to 99%, and a conventional occupancy report would record an improvement. Yet Return on Occupancy *fell*. The equation shows why: concessions held economic occupancy well below physical occupancy, and the cost of buying the extra occupancy reduced margin. The business is fuller and less productive.

Scenario B improves two factors at once without any new capital. Scenario C slightly *reduces* capacity yield, because more capital now stands behind each dollar of potential revenue, but increases ROO overall. Whether it is worth doing depends on the return on the additional capital, which we turn to below.

## Inside economic occupancy

Economic occupancy can itself be broken into three operational drivers:

$$
\text{Economic Occupancy} = \text{Physical Occupancy} \times \text{Rate Realization} \times \text{Credit Realization}
$$

- **Physical occupancy** is occupied unit-time divided by available unit-time: how much capacity is filled.
- **Rate realization** is billed revenue divided by what the occupied capacity would have earned at the asking rate: the effect of discounts, concessions and premiums. It can exceed 100% when a business achieves rates above its own asking price.
- **Credit realization** is collected revenue divided by billed revenue: the effect of bad debt.

In the baseline example, physical occupancy of 95.5%, rate realization of 99.0% and credit realization of 99.4% together produce economic occupancy of 94.0%. In Scenario A, physical occupancy rises to 99%, but rate realization falls to about 97%, which is why economic occupancy barely moves.

Multifamily and self-storage operators will recognize economic occupancy as an established industry measure: potential rent less vacancy, concessions and credit loss, divided by potential rent. Return on Occupancy deliberately uses the same concept and applies it consistently to every kind of occupancy business.

## Ancillary revenue

Many occupancy businesses also earn revenue that is not the sale of capacity time: food and beverage in a hotel, protection plans in self-storage, parking at an apartment community. To keep economic occupancy a pure measure of how well capacity is monetized, ancillary revenue is reported as its own factor:

$$
\text{ROO} = \text{Margin} \times \text{Economic Occupancy} \times (1 + a) \times \text{Capacity Yield}
$$

where *a* is ancillary revenue as a share of occupancy revenue, and margin is measured on total realized revenue. The identity still holds exactly, and ancillary revenue receives full credit in the return without distorting economic occupancy.

## Two lenses

Return on Occupancy can be applied from two perspectives, using the same equation.

| | Asset ROO | Enterprise ROO |
|---|---|---|
| Return | Net operating income | Net operating profit after tax |
| Capital | Gross undepreciated cost of the assets | Net operating invested capital |
| Perspective | Property, asset, portfolio | Operating company |
| Familiar equivalent | Yield on cost | Return on invested capital |

**Asset ROO** is the lens most owners and operators will use first. It measures capital at original cost, without deducting depreciation, so that returns do not drift upward as assets age simply because their book value falls. That would reward under-investment.

There is an important reason not to measure capital at current market value. If capital is defined as NOI divided by the market capitalization rate, then Asset ROO becomes NOI ÷ (NOI ÷ cap rate), which is simply the cap rate. The measure would then describe how the market prices the asset, not how well the asset is being managed.

**Enterprise ROO** applies the same equation to an operating company, using NOPAT and invested capital as defined for return on invested capital. Applied to the baseline portfolio, with $4.0 million of depreciation, $0.8 million of corporate overhead, a 21% operating tax rate and $160 million of net operating invested capital, NOPAT is $4.74 million and Enterprise ROO is 2.96%.

## Capital-light businesses

Some occupancy businesses control capacity with very little capital of their own: third-party hotel managers, franchisors and some coworking operators. For them, capacity yield can be extremely high and ROO can look extraordinary for reasons that have nothing to do with operating performance. Where invested capital is zero or negative, ROO is simply not meaningful. In that case the useful measure is return on revenue potential, Margin × Economic Occupancy, which shows how well the business converts the capacity it manages into return.

## Incremental Return on Occupancy

The occupancy equation also helps evaluate decisions that require new capital. For any project, the **incremental ROO** is the change in return divided by the change in invested capital:

$$
\text{Incremental ROO} = \frac{\Delta R}{\Delta IC}
$$

In Scenario C, NOI rose by $1.015 million on $10 million of additional capital, an incremental ROO of about 10.2%. Because this is higher than the portfolio's existing 6.00%, the project raises the overall return. Whether it creates value depends on whether 10.2% exceeds the cost of the capital used. Both comparisons belong in any capital decision.

## Managing with the equation

The occupancy equation is a management tool, not only a reporting formula. It tells each function how its work connects to the return on capital:

- **Demand and marketing** affect margin, through acquisition cost, and economic occupancy, through how quickly and fully capacity is filled.
- **Revenue management** affects economic occupancy, through rate realization and the trade-off between price and utilization.
- **Operations and retention** affect margin, through operating and turnover costs, and economic occupancy, through vacancy duration.
- **Finance and collections** affect economic occupancy, through credit realization.
- **Capital allocation** affects capacity yield, through what is paid for capacity and what is spent improving it.

When every function can see which factor its decisions move, and how much, the conflicting local optimizations described in the Introduction can be resolved against a single, shared objective. That is the purpose of Return on Occupancy.

The [Return on Occupancy framework page](/framework/return-on-occupancy) summarizes the definitions used in this chapter, and the complete methodology, including its conventions and edge cases, is published alongside the book.
