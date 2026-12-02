---
title: "The Economics of Retention"
description: "What a departing occupant really costs, and why longer stays are one of the most valuable levers in an occupancy business."
kind: chapter
authors: [amit-rathore]
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
edition: "0.1"
relatedFramework: [retention-intelligence, occupancy-intelligence]
relatedMetrics: [retention-rate, occupant-lifetime-value, time-to-occupancy]
relatedTools: ["financial-simulator", retention, vacancy-cost]
---

Every occupant eventually leaves. When they do, the business pays three times: once to prepare the unit for the next occupant, once in the revenue lost while it stands empty, and once to find and sign the replacement. Retention is the discipline of reducing how often that happens, and it is one of the most valuable and least measured levers in an occupancy business.

## The cost of a departure

The **replacement cost** of an occupant is:

$$
\text{Replacement cost} = \text{acquisition cost} + \text{turnover cost} + \text{contribution lost during vacancy}
$$

Take a apartment resident paying \$1,800 a month, with a 60% contribution margin, so that each occupied month contributes \$1,080. When the resident leaves, the unit is empty for about a month, turnover costs \$1,500 and acquiring the next resident costs \$1,250.

| Component | Cost |
|---|---|
| Acquisition of the replacement | \$1,250 |
| Turnover: cleaning, paint, repairs | \$1,500 |
| Contribution lost during one month of vacancy | \$1,080 |
| **Replacement cost** | **\$3,830** |

That is more than two months of the resident's rent. None of it appears on a rent roll, and most of it is spread across different budget lines, so it is rarely seen as a single number.

## Duration and turnover

How often a unit incurs replacement cost depends on how long occupants stay. In a steady state, a unit cycles through one stay plus one vacancy period at a time, so:

$$
\text{Turnovers per unit per year} = \frac{12}{\text{average stay (months)} + \text{vacancy between occupants (months)}}
$$

With an 18-month average stay and one month of vacancy, each unit turns over 12 ÷ 19 ≈ 0.63 times a year, costing about \$2,420 per unit per year in replacement cost. Extend the average stay to 24 months and turnover falls to 0.48 times a year.

The annual saving is about \$580 per unit. Across a 200-unit community it is roughly **\$116,000 a year**, achieved without raising rents or adding a single unit of capacity. At a 5.5% capitalization rate, that sustainable improvement would be worth about \$2.1 million of asset value.

## Lifetime value

Retention also changes the value of each occupant. Lifetime contribution is monthly contribution multiplied by the length of stay. At 18 months, the resident above contributes \$19,440, or \$18,190 net of their acquisition cost. At 24 months, they contribute \$25,920, or \$24,670 net.

Lifetime value is the right lens for judging both acquisition and retention spending. A retention programme that costs \$300 per resident is worth doing if it extends average stays enough to save more than \$300 per resident in replacement cost and lost contribution.

## Retention and price

Retention does not mean keeping occupants at any price. Renewal pricing is a trade-off between rate and duration. A large renewal increase raises rate realization if the occupant stays and triggers replacement cost if they leave. A small increase keeps more occupants but may leave the business below market.

The right renewal price balances the expected gain in rent against the expected cost of departure. In the example above, a renewal increase that adds \$50 a month for twelve months (\$600) is worth less than the \$3,830 replacement cost if it raises the chance of departure by more than about one in six. Real decisions require estimates of how departure probability responds to price, which is exactly the kind of relationship occupancy intelligence is designed to learn.

## Where retention appears in the occupancy equation

Retention improves two factors at once:

- **Margin**, because fewer departures mean lower acquisition and turnover costs;
- **Economic Occupancy**, because fewer departures mean less vacancy between occupants.

It is one of the few levers that improves both without new capital and without lowering price.

## Measuring retention properly

- **Retention rate** should be measured against occupants who were *eligible* to leave or renew in the period, not against all occupants.
- **Churn** and **average duration** should be tracked by segment, unit type and acquisition channel, because averages hide very different behaviour.
- **Turnover cost** and **vacancy between occupants** should be recorded per move-out, so replacement cost can be calculated rather than estimated.

## Limits

Some turnover is healthy. Occupants whose needs no longer match the capacity, or who cannot pay, are not worth retaining at any cost. In housing and care settings, retention practices must also respect occupants' rights and choices. The objective is not to prevent departures, but to stop paying for departures that better service, better pricing or better communication would have avoided.

The [Retention and Lifetime Value calculator](/tools/retention) applies this framework to your own figures. The next chapter brings price, occupancy and cost together to ask the central optimization question of the book: what level of occupancy is actually best?
