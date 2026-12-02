---
title: The Occupiable Unit
description: A universal model of monetizable capacity, and the unit-time measure that makes occupancy businesses comparable.
kind: chapter
authors: [amit-rathore]
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
edition: "0.1"
relatedFramework: [occupiable-unit, economic-occupancy]
---

Every occupancy business, whatever it sells, begins with a basic unit of capacity that can be allocated to a customer for a period of time. In an apartment community it is the apartment. In a hotel it is the room. In self-storage it is the storage unit, or more precisely the rentable square foot. In a data center it may be a rack or a kilowatt of contracted power.

This chapter introduces the **occupiable unit** as a universal abstraction. Defining it carefully is the first step toward measuring the economics of any occupancy business in a consistent way.

## A definition

> An **occupiable unit** is a defined unit of capacity that can be allocated to an occupant or customer for an identifiable period.

Three parts of that definition matter.

*Defined* means the unit has a clear identity and a consistent size. An apartment is a unit; so is a parking space. A building is not, because it contains many units with different economics.

*Allocated to an occupant* means the unit can be committed to a specific customer, by a booking, a lease, a membership or a contract, so that it is unavailable to others while it is occupied.

*An identifiable period* means occupancy has a start and an end, even if the end is uncertain. This is what makes capacity time-dependent, and therefore perishable.

## The attributes of an occupiable unit

The economic behaviour of any occupiable unit can be described by a common set of attributes.

| Attribute | What it describes |
|---|---|
| Identity | A unique identifier and an asset classification |
| Capacity | The quantity or size of the inventory |
| Availability | When the unit can be monetized |
| Time | The billing or utilization period |
| Occupancy | Whether, and how, the unit is being used: contractually, physically or productively |
| Price | The rate charged per unit of time |
| Demand | The potential customer demand for the unit |
| Acquisition cost | The cost of securing an occupant |
| Retention | The expected duration of occupancy |
| Operating costs | The cost of delivering the capacity |
| Capital | The capital attributable to the unit |
| Revenue | Revenue recognized and collected from the unit |
| Profitability | The unit's contribution to operating profit |
| Future value | The unit's projected economic contribution |

These attributes are present in every occupancy business, even where they are not measured. A hotel room has an acquisition cost (distribution commissions, marketing), an expected duration (length of stay) and a capital basis (its share of the building), just as an apartment does. The difference is in their magnitudes and time scales.

## Unit-time: the common measure

Occupancy businesses sell the use of capacity for time, so the right way to measure capacity is in **unit-time**: unit-nights, unit-months, desk-hours, space-minutes, square-foot-years, kilowatt-months.

Consider a 200-unit apartment community over a 30-day month. Its available capacity is not 200 units; it is 6,000 unit-days, or 200 unit-months. If 180 apartments were occupied for the whole month and 20 were vacant, occupied capacity was 180 unit-months. If instead some units were occupied for part of the month, occupied capacity is the sum of the occupied days across all units.

Measuring in unit-time has three benefits.

**It makes periods comparable.** A hotel reporting nightly occupancy and an apartment community reporting monthly occupancy are both measuring occupied unit-time as a share of available unit-time.

**It prevents a common error.** Annual revenue divided by a snapshot count of units, such as the number of units occupied on the last day of the year, mixes a flow with a stock. The result can be badly misleading if occupancy changed during the year. Revenue should be compared with the unit-time that produced it.

**It makes potential revenue precise.** If we know the available unit-time and the asking rate for each unit type, we know exactly how much the capacity could have earned at that rate. That figure, **potential revenue**, is the foundation of economic occupancy and of the occupancy equation.

## Available capacity, total capacity and occupied capacity

Not all controlled capacity is available to be sold. Units may be offline for renovation, out of service, held for staff or closed by regulation. It helps to distinguish three quantities:

- **Total capacity:** all controlled inventory, including units that are unavailable.
- **Available capacity:** capacity that can currently be monetized.
- **Occupied capacity:** capacity that is being used by occupants.

Two ratios follow:

$$
\text{Physical Occupancy} = \frac{\text{occupied unit-time}}{\text{available unit-time}}
\qquad
\text{Total Capacity Utilization} = \frac{\text{occupied unit-time}}{\text{total unit-time}}
$$

Where a business chooses to keep units offline, for example while renovating them, the Return on Occupancy methodology counts those units as available. The choice to hold them vacant has a cost, and that cost should be visible in physical occupancy rather than hidden by removing the units from the denominator. Only capacity that is unavailable for reasons the business does not control is excluded.

## Occupancy is not one thing

Even "occupied" needs a definition, because occupancy can mean different things.

| Type | Meaning |
|---|---|
| Physical occupancy | Capacity that is physically occupied |
| Contractual occupancy | Capacity committed under an agreement |
| Billable occupancy | Capacity generating billable revenue |
| Productive utilization | Capacity being economically used |
| Economic occupancy | Realized revenue relative to potential revenue |

A commercial office may be fully leased, and therefore contractually occupied, while being physically used only a few days a week. A hotel room may be physically occupied by a guest on a complimentary stay that generates no revenue. A storage unit may be rented to a customer who has stopped paying. Each industry needs its own precise definitions, and the framework does not impose one universal definition of "occupied." What it does require is that the definition be stated and applied consistently.

## From physical to economic occupancy

The most important distinction is between physical occupancy and **economic occupancy**. Physical occupancy tells us how much capacity is filled. Economic occupancy tells us how much of the capacity's earning potential was actually captured:

$$
\text{Economic Occupancy} = \frac{\text{realized occupancy revenue}}{\text{potential revenue at the asking rate}}
$$

The gap between the two is made up of three things: price concessions and discounts, which mean occupied units earn less than the asking rate; credit losses, which mean billed revenue is not collected; and, of course, vacancy itself. Chapter 5 develops this distinction, and Chapter 6 shows how economic occupancy becomes one of the three factors of Return on Occupancy.

## The unit as the atom of the business

Defining the occupiable unit carefully may seem like bookkeeping, but it is the foundation of everything that follows. Once capacity is measured in unit-time and priced at a stated reference rate, the economics of vacancy, acquisition, pricing, retention and capital can all be expressed per unit and aggregated consistently across a property, a portfolio or an entire company. The same questions can then be asked of an apartment, a hotel room, a storage unit or a rack of servers, and the answers can be compared.
