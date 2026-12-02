---
title: "Time to Occupancy"
description: "How long a unit stays empty between becoming available and being occupied again."
name: "Time to Occupancy"
formula: "\\text{Time to occupancy} = \\text{date occupied} - \\text{date available}"
formulaText: "Time between availability and new occupancy"
inputs:
  - { name: "Date available", unit: "date", description: "When the unit became available." }
  - { name: "Date occupied", unit: "date", description: "When the next occupant arrived." }
unit: "days"
methodologyVersion: "1.0.0"
layer: occupancy
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
relatedFramework: ["occupancy-intelligence", "demand-intelligence"]
relatedGlossary: ["time-to-occupancy", "cost-of-vacancy"]
relatedTools: ["vacancy-cost"]
---
How long a unit stays empty between becoming available and being occupied again.

## Formula

$$
\text{Time to occupancy} = \text{date occupied} - \text{date available}
$$

## Inputs

| Input | Unit | Description |
|---|---|---|
| Date available | date | When the unit became available. |
| Date occupied | date | When the next occupant arrived. |

## Example

A unit available on 1 March and occupied on 22 March: 21 days. *(Hypothetical figures.)*

## Interpretation

Each day of delay consumes perishable capacity; shortening it reduces vacancy without changing price.

## Financial statement relationship

Drives vacancy loss on the P&L.

## Applicable industries

All with turnover between occupants.

## Common mistakes

- Starting the clock at move-in readiness instead of availability.

## Limitations

Averages hide long-tail vacancies.
