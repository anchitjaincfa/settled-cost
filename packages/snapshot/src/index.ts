import { z } from "zod";
import {
  canonicalJson,
  computeFullyLoadedMetric,
  formatUsdDecimal,
  isSettledUnderPolicy,
} from "../../domain/src/index.js";
import { representativeScenario } from "../../scenarios/src/index.js";

const moneyString = z.string().regex(/^-?\d+\.\d{6}$/);
const basisSchema = z.enum([
  "list_estimate",
  "contract_estimate",
  "invoice_allocated",
  "assumed_rate",
]);

export const SnapshotSchema = z.strictObject({
  schemaVersion: z.literal("1.0.0"),
  origin: z.literal("simulated"),
  generatedAt: z.iso.datetime(),
  cohort: z.strictObject({
    id: z.string(),
    asOf: z.iso.datetime(),
    policyId: z.string(),
    reopenWindowHours: z.number().int().positive(),
  }),
  metric: z.strictObject({
    name: z.literal("fully_loaded_cost_per_settled_resolution"),
    availability: z.enum(["available", "undefined_zero_settled", "undefined_no_cost_data"]),
    numeratorUsd: moneyString,
    numeratorCompleteness: z.enum(["complete", "lower_bound"]),
    denominatorSettledEpisodes: z.number().int().nonnegative(),
    eligibleEpisodeCount: z.number().int().nonnegative(),
    usdPerSettledEpisode: moneyString.nullable(),
    basis: z.enum(["none", "single", "composite"]),
    basisComposition: z.array(z.strictObject({
      basis: basisSchema,
      usd: moneyString,
    })),
    outcomeMaturity: z.enum(["provisional", "settled"]),
    costMaturity: z.enum(["estimated", "reconciled"]),
    gapIds: z.array(z.string()),
    handlingBreakdown: z.record(z.string(), z.number().int().nonnegative()),
    evidenceBreakdown: z.record(z.string(), z.number().int().nonnegative()),
  }).superRefine((metric, context) => {
    if ((metric.availability === "available") !== (metric.usdPerSettledEpisode !== null)) {
      context.addIssue({ code: "custom", message: "Available metrics require a ratio; unavailable metrics forbid one." });
    }
    if (metric.availability === "available" && metric.basis === "none") {
      context.addIssue({ code: "custom", message: "An available metric must identify at least one cost basis." });
    }
    if (metric.denominatorSettledEpisodes > metric.eligibleEpisodeCount) {
      context.addIssue({ code: "custom", message: "The denominator cannot exceed eligible episodes." });
    }
    const expectedBasis =
      metric.basisComposition.length === 0 ? "none"
      : metric.basisComposition.length === 1 ? "single"
      : "composite";
    if (metric.basis !== expectedBasis) {
      context.addIssue({ code: "custom", message: "Basis label must match its composition." });
    }
  }),
  counts: z.strictObject({
    episodes: z.number().int().nonnegative(),
    eligible: z.number().int().nonnegative(),
    excluded: z.number().int().nonnegative(),
    settled: z.number().int().nonnegative(),
    open: z.number().int().nonnegative(),
    failed: z.number().int().nonnegative(),
  }),
  gaps: z.array(z.strictObject({
    id: z.string(),
    episodeId: z.string().nullable(),
    kind: z.string(),
    affectedUsd: moneyString.nullable(),
    detail: z.string(),
  })),
  episodes: z.array(z.strictObject({
    id: z.string(),
    state: z.enum(["open", "provisional", "settled", "failed"]),
    resolvedAt: z.iso.datetime().nullable(),
    sourceWatermark: z.iso.datetime().nullable(),
    agentRuns: z.number().int().nonnegative(),
    handlingMode: z.enum(["autonomous", "human_assisted", "escalated_to_human"]),
    outcomeEvidence: z.enum(["confirmed", "assumed", "timeout"]),
    revision: z.number().int().positive(),
    qualifyingReopens: z.number().int().nonnegative(),
    postSettlementRecurrences: z.number().int().nonnegative(),
  })),
  limitations: z.array(z.string()),
});

export type Snapshot = z.infer<typeof SnapshotSchema>;

export function generateSnapshot(): Snapshot {
  const scenario = representativeScenario();
  const metric = computeFullyLoadedMetric(scenario);
  const eligible = scenario.episodes.filter(({ agentRuns }) => agentRuns > 0);
  const settled = eligible.filter((episode) => isSettledUnderPolicy(scenario, episode));
  const snapshot: Snapshot = {
    schemaVersion: "1.0.0",
    origin: "simulated",
    generatedAt: scenario.asOf,
    cohort: {
      id: scenario.id,
      asOf: scenario.asOf,
      policyId: scenario.policy.id,
      reopenWindowHours: scenario.policy.reopenWindowHours,
    },
    metric: {
      name: "fully_loaded_cost_per_settled_resolution",
      availability: metric.availability,
      numeratorUsd: formatUsdDecimal(metric.numeratorMicroUsd),
      numeratorCompleteness: metric.numeratorCompleteness,
      denominatorSettledEpisodes: metric.denominatorSettledEpisodes,
      eligibleEpisodeCount: metric.eligibleEpisodeCount,
      usdPerSettledEpisode:
        metric.microUsdPerSettledEpisode === null
          ? null
          : formatUsdDecimal(metric.microUsdPerSettledEpisode),
      basis: metric.basis,
      basisComposition: metric.basisComposition.map(({ basis, microUsd }) => ({
        basis,
        usd: formatUsdDecimal(microUsd),
      })),
      outcomeMaturity: metric.outcomeMaturity,
      costMaturity: metric.costMaturity,
      gapIds: [...metric.gapIds],
      handlingBreakdown: { ...metric.handlingBreakdown },
      evidenceBreakdown: { ...metric.evidenceBreakdown },
    },
    counts: {
      episodes: scenario.episodes.length,
      eligible: eligible.length,
      excluded: scenario.episodes.length - eligible.length,
      settled: settled.length,
      open: eligible.filter(({ state }) => state === "open").length,
      failed: eligible.filter(({ state }) => state === "failed").length,
    },
    gaps: scenario.gaps.map((gap) => ({
      id: gap.id,
      episodeId: gap.episodeId,
      kind: gap.kind,
      affectedUsd: gap.affectedMicroUsd === null ? null : formatUsdDecimal(gap.affectedMicroUsd),
      detail: gap.detail,
    })),
    episodes: scenario.episodes.map((episode) => ({
      id: episode.id,
      state: episode.state,
      resolvedAt: episode.resolvedAt,
      sourceWatermark: episode.sourceWatermark,
      agentRuns: episode.agentRuns,
      handlingMode: episode.handlingMode,
      outcomeEvidence: episode.outcomeEvidence,
      revision: episode.revision,
      qualifyingReopens: episode.qualifyingReopens,
      postSettlementRecurrences: episode.postSettlementRecurrences,
    })),
    limitations: [
      "All events, outcomes, costs, invoices, and gaps are simulated.",
      "Recomputation demonstrates deterministic arithmetic, not that the inputs are true.",
      "The modeled input shapes are not live-integration-verified.",
    ],
  };
  return SnapshotSchema.parse(snapshot);
}

export function generateCanonicalSnapshot(): string {
  return canonicalJson(generateSnapshot());
}
