import { codeUnitCompare, divideRoundedHalfUp } from "./money.js";
import { ledgerTotal, totalsByBasis, validateLedger } from "./ledger.js";
import { parseInstant } from "./time.js";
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

export function isSettledUnderPolicy(input: CohortInput, episode: Episode): boolean {
  if (episode.state !== "settled" || !episode.resolvedAt || !episode.sourceWatermark) return false;
  const resolvedAt = parseInstant(episode.resolvedAt, "resolvedAt");
  const deadline = resolvedAt + input.policy.reopenWindowHours * 60 * 60 * 1_000;
  const coveredThrough = Math.min(
    parseInstant(input.asOf, "asOf"),
    parseInstant(episode.sourceWatermark, "sourceWatermark"),
  );
  return deadline <= coveredThrough;
}

export function computeFullyLoadedMetric(input: CohortInput): FullyLoadedMetric {
  validateLedger(input.ledger);
  const asOf = parseInstant(input.asOf, "asOf");
  const episodeById = new Map<string, Episode>();
  for (const episode of input.episodes) {
    if (episodeById.has(episode.id)) throw new Error(`Duplicate episode id: ${episode.id}`);
    if (episode.cohortId !== input.id) {
      throw new Error(`Episode ${episode.id} belongs to another cohort.`);
    }
    parseInstant(episode.openedAt, `openedAt for ${episode.id}`);
    episodeById.set(episode.id, episode);
  }
  for (const line of input.ledger) {
    if (line.cohortId !== input.id) {
      throw new Error(`Ledger line ${line.id} belongs to another cohort.`);
    }
    if (line.episodeId !== null && !episodeById.has(line.episodeId)) {
      throw new Error(`Ledger line ${line.id} references unknown episode ${line.episodeId}.`);
    }
  }

  const eligibleEpisodes = input.episodes.filter(
    (episode) =>
      episode.agentRuns > 0 &&
      parseInstant(episode.openedAt, `openedAt for ${episode.id}`) <= asOf,
  );
  const eligibleIds = new Set(eligibleEpisodes.map(({ id }) => id));
  const relevantGaps = input.gaps.filter(
    (gap) => gap.episodeId === null || eligibleIds.has(gap.episodeId),
  );
  const settled = eligibleEpisodes.filter((episode) => isSettledUnderPolicy(input, episode));
  const cohortLedger = input.ledger.filter(
    (line) =>
      parseInstant(line.effectiveAt, `effectiveAt for ${line.id}`) <= asOf &&
      (line.episodeId === null || eligibleIds.has(line.episodeId)),
  );

  const netByEpisode = new Map<string, bigint>();
  for (const line of cohortLedger) {
    if (line.episodeId !== null) {
      netByEpisode.set(line.episodeId, (netByEpisode.get(line.episodeId) ?? 0n) + line.microUsd);
    }
  }
  for (const episode of eligibleEpisodes) {
    const hasPositiveDirectCost = (netByEpisode.get(episode.id) ?? 0n) > 0n;
    const hasLinkedCostGap = relevantGaps.some(
      (gap) => gap.episodeId === episode.id && COST_GAPS.has(gap.kind),
    );
    if (!hasPositiveDirectCost && !hasLinkedCostGap) {
      throw new Error(`Eligible episode ${episode.id} has neither net direct cost nor a linked cost gap.`);
    }
  }

  const numeratorMicroUsd = ledgerTotal(cohortLedger);
  const byBasis = totalsByBasis(cohortLedger);
  const basisComposition: BasisAmount[] = [...byBasis.entries()]
    .filter(([, microUsd]) => microUsd !== 0n)
    .sort(([a], [b]) => codeUnitCompare(a, b))
    .map(([basis, microUsd]) => ({ basis, microUsd }));
  const hasCostPopulation = numeratorMicroUsd > 0n;
  const numeratorCompleteness = relevantGaps.some(
    (gap) => COST_GAPS.has(gap.kind) || gap.kind === "unattributed_cost",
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
    gapIds: relevantGaps.map(({ id }) => id).sort(codeUnitCompare),
    handlingBreakdown,
    evidenceBreakdown,
  };
}
