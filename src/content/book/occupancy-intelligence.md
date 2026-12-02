---
title: "Occupancy Intelligence"
description: "Predictive and causal models of how an occupancy business responds to decisions: demand, price, renewal, time to occupancy and cost, and how to learn them responsibly."
kind: chapter
authors: [amit-rathore]
status: published
publishedAt: 2026-12-02
approvals: { author: 2026-12-02, financial: 2026-12-02 }
edition: "0.1"
relatedFramework: ["occupancy-intelligence", "demand-intelligence", "revenue-intelligence", "retention-intelligence"]
relatedMetrics: ["economic-occupancy", "retention-rate", "time-to-occupancy"]
relatedTools: ["optimal-occupancy", "retention"]
---

The financial digital twin describes the business as it is and as it was. **Occupancy intelligence** describes how it will respond: to the market, to the season and, above all, to management's own decisions. It is the set of models that turns the twin from a record into a guide.

## Prediction and causation

Two kinds of model are needed, and they answer different questions.

**Predictive models** answer "what will happen?": how many residents will give notice next month, how many leads will arrive, what occupancy will be in eight weeks. They are judged by accuracy.

**Causal models** answer "what will happen *if we act*?": how many more residents will renew if the increase is 2% instead of 4%, how much faster units will lease if they are listed two weeks earlier, how occupancy will respond to a price change. They are judged by whether their predicted effects actually occur when the action is taken.

Optimization needs causal models. A purely predictive model can be badly misleading when used to choose actions. Higher-priced units may lease faster because they are better units, not because high prices attract occupants; a model that learns "higher price, faster leasing" from that data would recommend raising prices everywhere.

## The driver models

Occupancy intelligence consists of models for each branch of the occupancy equation:

- **Demand and conversion:** leads, tours, applications and leases by channel, unit type, season and price.
- **Price response:** how occupancy and time to occupancy respond to the asking rate, by segment and season. This is the demand curve in Chapter 13, learned from data rather than assumed.
- **Renewal and churn:** the likelihood that each occupant renews, as a function of the renewal offer, tenure, payment history, service experience and market conditions.
- **Time to occupancy:** notice-to-vacate, make-ready and leasing durations, and what shortens them.
- **Collections:** the likelihood and timing of payment, and the effect of different collection actions.
- **Cost response:** how variable and churn-driven costs respond to occupancy, turnover and service decisions.
- **Capital response:** the rent and retention effect of renovations and amenities.

Each model feeds the twin's projections, so that the effect of any decision can be traced through every factor of Return on Occupancy.

## Learning causal effects

Causal effects are learned in three main ways:

1. **Controlled experiments.** Varying a decision deliberately, within narrow limits, across comparable units or time periods, and comparing outcomes. Small, continuous experiments on renewal offers or listing timing are the most reliable source of causal knowledge an occupancy business can have.
2. **Natural variation.** Using differences that already occur, such as units that came available at different points in the season, and adjusting carefully for what else differs.
3. **Structural knowledge.** Building in relationships that are known to hold, such as capacity limits, lease terms and the arithmetic of the occupancy equation, so that models do not have to learn them from data.

The goal is not perfect models. It is models that are good enough to rank decisions correctly, and honest about their uncertainty.

## Uncertainty

Every prediction carries uncertainty, and decisions should account for it. A renewal model that is confident about long-tenured residents and unsure about new ones should lead to different behaviour for each: firm offers where the model is confident, cautious offers or small experiments where it is not. Reporting uncertainty is also what allows people to trust a model: a system that says "I don't know" when it doesn't is more credible than one that is always certain.

## Responsible intelligence

Occupancy decisions affect people's homes, livelihoods and care. Occupancy intelligence must be built within clear limits:

- **No protected characteristics, and no proxies for them.** Models must not use race, religion, national origin, sex, familial status, disability or other protected characteristics, or features that stand in for them, in decisions about who is offered housing or on what terms.
- **Fair and explainable offers.** Pricing and renewal decisions should be explainable in terms of the unit, the market and the occupancy, not the person.
- **Experiments within guardrails.** Price and offer experiments should vary within narrow bands that are fair to every occupant, and comply with rent regulation and lease law.
- **Human review** of model behaviour, regularly and whenever results look unusual.

These are not obstacles to optimization. They define the space within which Return on Occupancy is optimized.

## From intelligence to decisions

With a twin that knows the state of the business and models that predict how it will respond, it becomes possible to value each decision before it is made. That is the subject of the next chapter.
