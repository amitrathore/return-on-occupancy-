---
title: "The Optimal Occupancy Curve"
description: "Why maximum occupancy is not always optimal, and how to find the level of occupancy that maximizes profit and return on capital."
kind: chapter
authors: [amit-rathore]
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
edition: "0.1"
relatedFramework: [revenue-intelligence, occupancy-intelligence]
relatedMetrics: [physical-occupancy, revenue-per-available-unit, economic-occupancy]
relatedTools: [optimal-occupancy]
---

If occupancy is good, more occupancy must be better. That intuition drives a great deal of management behaviour in occupancy businesses: targets set at 95% or above, bonuses tied to occupancy, and concern whenever a property falls below its peers. This chapter shows why the intuition is often wrong, and how to find the level of occupancy that actually maximizes financial results.

## Price and occupancy pull against each other

For most occupancy businesses, demand responds to price. Lower prices attract more occupants; higher prices attract fewer. The relationship differs by industry, market and season, but its direction is almost universal.

That means occupancy is not an independent target. It is the *result* of a pricing decision. Choosing an occupancy level is choosing a price, and choosing a price is choosing an occupancy level.

## A simple model

To see the trade-off clearly, consider a hypothetical hotel with 100 rooms available every night, a variable cost of \$20 for each occupied room night, and \$180,000 of fixed annual operating costs. Assume demand follows a simple straight line: at \$100 a night the hotel would be 95% occupied, and every \$1 increase in price reduces occupancy by 0.65 percentage points, up to a maximum of 100%.

Annual profit at any price is:

$$
\text{Profit} = (\text{price} - \$20) \times 365 \times 100 \times \text{occupancy(price)} - \$180{,}000
$$

| Price | Occupancy | Revenue | Variable cost | **Annual profit** |
|---|---|---|---|---|
| \$100 | 95.0% | \$3,467,500 | \$693,500 | **\$2,594,000** |
| \$130 | 75.5% | \$3,582,475 | \$551,150 | **\$2,851,325** |
| \$135 | 72.3% | \$3,560,119 | \$527,425 | **\$2,852,694** |
| \$140 | 69.0% | \$3,525,900 | \$503,700 | **\$2,842,200** |

At \$100 the hotel is nearly full. At \$135 it is less than three-quarters full, yet it earns about \$259,000 more a year. Two things happen as price rises: each occupied room earns more, and fewer rooms incur variable costs. Up to a point, the gain on every room sold outweighs the loss of the marginal rooms that go unsold.

In this model, profit peaks at a price of about \$133, with occupancy around 73.5%. Beyond that, the rooms lost cost more than the extra rate earns.

## The shape of the curve

Plotted against price, profit rises, flattens and then falls. Plotted against occupancy, the same curve tells the more surprising story: profit is highest well below full occupancy, and the last points of occupancy are the most expensive to buy.

The curve also has a second region worth noticing. At very low prices, modelled demand exceeds capacity: the hotel would be full and turning guests away. In that range, raising price costs nothing in occupancy at all. Any business that is consistently full is almost certainly pricing below its optimum.

## What moves the optimum

The optimal point is not fixed. In this model:

- **Higher variable costs** move the optimum toward higher prices and lower occupancy, because each additional occupied unit contributes less.
- **More price-sensitive demand** moves the optimum toward lower prices and higher occupancy, because raising price loses more occupants.
- **Fixed costs** move the whole curve up or down but do not change the optimal price, because they are incurred at every price.

That last point surprises many managers. A property with high fixed costs does not need higher occupancy to be profitable in the sense of choosing a different price; it needs the right price for its demand and variable costs, and enough revenue to cover the fixed costs at that price.

## Beyond the simple model

Real businesses are more complex than a straight-line demand curve. Demand varies by season, day and segment. Occupants differ in length of stay, ancillary spending and likelihood of renewing. Competitors respond to price changes. In residential housing, prices are set for long periods and regulation may limit them.

Each of these complications changes where the optimum lies, but not the principle. The most profitable level of occupancy is found where the marginal revenue from selling one more unit of capacity equals its marginal cost, including the price given up on every other unit, and the acquisition, turnover and retention effects of the occupants attracted.

## Occupancy and return on capital

In the occupancy equation, moving toward the optimum raises **Margin**, because fewer variable costs are incurred per dollar of revenue, while **Economic Occupancy** may rise or fall depending on whether the rate gain outweighs the vacancy. The test is the product: Return on Occupancy, not occupancy itself.

This is why Return on Occupancy treats occupancy as an economic outcome rather than a goal. A management team that maximizes occupancy will often leave money on the table. A team that maximizes Return on Occupancy will choose the occupancy level that its prices, costs and demand justify.

## Using the idea responsibly

The optimal occupancy curve is a tool for pricing and capacity decisions, not a licence to hold capacity empty regardless of its purpose. In housing and care, occupancy also serves people, and decisions are constrained by law, contracts and obligations to occupants. Within those constraints, the curve's lesson holds: full is not the same as best.

The [Optimal Occupancy Simulator](/tools/optimal-occupancy) lets you explore the model in this chapter, change its assumptions and see how the optimum moves.
