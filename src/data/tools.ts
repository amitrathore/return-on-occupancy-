/**
 * Interactive tool registry (brief §13). IDs are stable and used in content
 * front matter (`relatedTools`). Only `available` tools are linked publicly.
 */

export const TOOL_IDS = [
  "roo-calculator",
  "vacancy-cost",
  "optimal-occupancy",
  "cost-per-occupancy",
  "asset-value",
  "retention",
  "capital-productivity",
  "financial-simulator",
  "assessment",
] as const;

export type ToolId = (typeof TOOL_IDS)[number];

export interface Tool {
  id: ToolId;
  title: string;
  summary: string;
  /** Roadmap phase (brief §40). */
  phase: 1 | 2 | 3;
  status: "available" | "planned";
}

export const TOOLS: Record<ToolId, Tool> = {
  "roo-calculator": {
    id: "roo-calculator",
    title: "Return on Occupancy Calculator",
    summary: "Decompose return on capital into Margin, Economic Occupancy and Capacity Yield.",
    phase: 1,
    status: "available",
  },
  "vacancy-cost": {
    id: "vacancy-cost",
    title: "Cost of Vacancy Calculator",
    summary: "Quantify the revenue and contribution lost to unused capacity.",
    phase: 1,
    status: "available",
  },
  "cost-per-occupancy": {
    id: "cost-per-occupancy",
    title: "Cost Per Occupancy Calculator",
    summary: "Measure acquisition efficiency, payback and lifetime contribution.",
    phase: 1,
    status: "available",
  },
  "asset-value": {
    id: "asset-value",
    title: "Asset Value Simulator",
    summary: "See how sustainable NOI improvements translate into asset value.",
    phase: 1,
    status: "available",
  },
  "optimal-occupancy": {
    id: "optimal-occupancy",
    title: "Optimal Occupancy Simulator",
    summary: "Explore why 100% occupancy is not always the most profitable point.",
    phase: 2,
    status: "available",
  },
  retention: {
    id: "retention",
    title: "Retention and Lifetime Value Calculator",
    summary: "Estimate occupant lifetime contribution and the value of retention.",
    phase: 2,
    status: "available",
  },
  "capital-productivity": {
    id: "capital-productivity",
    title: "Capital Productivity Calculator",
    summary: "Revenue and operating profit per dollar of capital deployed.",
    phase: 2,
    status: "available",
  },
  "financial-simulator": {
    id: "financial-simulator",
    title: "Integrated ROO Simulator",
    summary: "Move pricing, retention, cost and capital levers and follow them through the three statements to ROO and asset value.",
    phase: 3,
    status: "available",
  },
  assessment: {
    id: "assessment",
    title: "ROO Maturity Assessment",
    summary: "Assess how your organization manages the economics of occupancy.",
    phase: 3,
    status: "available",
  },
};

export function toolPath(id: ToolId): string {
  return `/tools/${id}`;
}
