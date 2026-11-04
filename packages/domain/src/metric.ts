import { codeUnitCompare, divideRoundedHalfUp } from "./money.js";
import { ledgerTotal, totalsByBasis, validateLedger } from "./ledger.js";
import type {
  BasisAmount,
  CohortInput,
  Episode,
  FullyLoadedMetric,
  HandlingMode,
  OutcomeEvidence,
} from "./types.js";

const HANDLING: readonly HandlingMode[] = [
  "autonomous",
  "human_assisted",
  "escalated_to_human",
];
const EVIDENCE: readonly OutcomeEvidence[] = ["confirmed", "assumed", "timeout"];
const COST_GAPS = new Set(["missing_usage", "unknown_price", "invoice_residual"]);

function timestamp(value: string, field: string): number {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) throw new Error(`Invalid ${field}: ${value}`);
  return parsed;
}

export function isSettledUnderPolicy(input: CohortInput, episode: Episode): boolean {
  if (episode.state !== "settled" || !episode.resolvedAt || !episode.sourceWatermark) return false;
  const resolvedAt = timestamp(episode.resolvedAt, "resolvedAt");
  const deadline = resolvedAt + input.policy.reopenWindowHours * 60 * 60 * 1_000;
  const coveredThrough = Math.min(
    timestamp(input.asOf, "asOf"),
    timestamp(episode.sourceWatermark, "sourceWatermark"),
  );
  return deadline <= coveredThrough;
}

export function computeFullyLoadedMetric(input: CohortInput): FullyLoadedMetric {
  validateLedger(input.ledger);
  const episodeById = new Map<string, Episode>();
  for (const episode of input.episodes) {
    if (episodeById.has(episode.id)) throw new Error(`Duplicate episode id: ${episode.id}`);
    if (episode.cohortId !== input.id) {
      throw new Error(`Episode ${episode.id} belongs to another cohort.`);
    }
    episodeById.set(episode.id, episode);
  }
  for (const line of input.ledger) {
    if (line.episodeId !== null && !episodeById.has(line.episodeId)) {
      throw new Error(`Ledger line ${line.id} references unknown episode ${line.episodeId}.`);
    }
  }

  const eligibleEpisodes = input.episodes.filter((episode) => episode.agentRuns > 0);
  const eligibleIds = new Set(eligibleEpisodes.map(({ id }) => id));
  const settled = eligibleEpisodes.filter((episode) => isSettledUnderPolicy(input, episode));
  const cohortLedger = input.ledger.filter(
    (line) => line.cohortId === input.id && (line.episodeId === null || eligibleIds.has(line.episodeId)),
  );

  for (const episode of eligibleEpisodes) {
    const hasDirectCost = cohortLedger.some((line) => line.episodeId === episode.id);
    const hasLinkedCostGap = input.gaps.some(
      (gap) => gap.episodeId === episode.id && COST_GAPS.has(gap.kind),
    );
    if (!hasDirectCost && !hasLinkedCostGap) {
      throw new Error(`Eligible episode ${episode.id} has neither direct cost nor a linked cost gap.`);
    }
  }

  const numeratorMicroUsd = ledgerTotal(cohortLedger);
  const byBasis = totalsByBasis(cohortLedger);
  const basisComposition: BasisAmount[] = [...byBasis.entries()]
    .filter(([, microUsd]) => microUsd !== 0n)
    .sort(([a], [b]) => codeUnitCompare(a, b))
    .map(([basis, microUsd]) => ({ basis, microUsd }));
  const hasCostPopulation = cohortLedger.length > 0;
  const numeratorCompleteness = input.gaps.some(
    (gap) => COST_GAPS.has(gap.kind) && gap.affectedMicroUsd === null,
  ) ? "lower_bound" : "complete";
  const availability =
    !hasCostPopulation
      ? "undefined_no_cost_data"
      : settled.length === 0
        ? "undefined_zero_settled"
        : "available";

  const handlingBreakdown = Object.fromEntries(
    HANDLING.map((mode) => [mode, settled.filter((episode) => episode.handlingMode === mode).length]),
  ) as Record<HandlingMode, number>;
  const evidenceBreakdown = Object.fromEntries(
    EVIDENCE.map((evidence) => [
      evidence,
      settled.filter((episode) => episode.outcomeEvidence === evidence).length,
    ]),
  ) as Record<OutcomeEvidence, number>;

  return {
    cohortId: input.id,
    origin: input.origin,
    numeratorMicroUsd,
    denominatorSettledEpisodes: settled.length,
    eligibleEpisodeCount: eligibleEpisodes.length,
    microUsdPerSettledEpisode:
      availability !== "available" ? null : divideRoundedHalfUp(numeratorMicroUsd, settled.length),
    availability,
    numeratorCompleteness,
    basis: basisComposition.length === 0 ? "none" : basisComposition.length === 1 ? "single" : "composite",
    basisComposition,
    outcomeMaturity: input.outcomeMaturity,
    costMaturity: input.costMaturity,
    gapIds: input.gaps.map(({ id }) => id).sort(codeUnitCompare),
    handlingBreakdown,
    evidenceBreakdown,
  };
}
