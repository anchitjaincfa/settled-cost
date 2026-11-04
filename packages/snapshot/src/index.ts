import { z } from "zod";
import {
  canonicalJson,
  computeFullyLoadedMetric,
  formatUsdDecimal,
} from "../../domain/src/index.js";
import { representativeScenario } from "../../scenarios/src/index.js";

const moneyString = z.string().regex(/^-?\d+\.\d{6}$/);

export const SnapshotSchema = z.object({
  schemaVersion: z.literal("1.0.0"),
  origin: z.literal("simulated"),
  generatedAt: z.string(),
  cohort: z.object({
    id: z.string(),
    asOf: z.string(),
    policyId: z.string(),
    reopenWindowHours: z.number().int().positive(),
  }),
  metric: z.object({
    name: z.literal("fully_loaded_cost_per_settled_resolution"),
    availability: z.enum(["available", "undefined_zero_settled"]),
    numeratorUsd: moneyString,
    denominatorSettledEpisodes: z.number().int().nonnegative(),
    usdPerSettledEpisode: moneyString.nullable(),
    basis: z.enum(["single", "composite"]),
    basisComposition: z.array(z.object({
      basis: z.enum([
        "list_estimate",
        "contract_estimate",
        "invoice_allocated",
        "assumed_rate",
      ]),
      usd: moneyString,
    })),
    outcomeMaturity: z.enum(["provisional", "settled"]),
    costMaturity: z.enum(["estimated", "reconciled"]),
    gapIds: z.array(z.string()),
  }),
  counts: z.object({
    episodes: z.number().int().nonnegative(),
    settled: z.number().int().nonnegative(),
    open: z.number().int().nonnegative(),
    failed: z.number().int().nonnegative(),
  }),
  episodes: z.array(z.object({
    id: z.string(),
    state: z.enum(["open", "provisional", "settled", "failed"]),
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
      denominatorSettledEpisodes: metric.denominatorSettledEpisodes,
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
    },
    counts: {
      episodes: scenario.episodes.length,
      settled: scenario.episodes.filter(({ state }) => state === "settled").length,
      open: scenario.episodes.filter(({ state }) => state === "open").length,
      failed: scenario.episodes.filter(({ state }) => state === "failed").length,
    },
    episodes: scenario.episodes.map((episode) => ({
      id: episode.id,
      state: episode.state,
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
