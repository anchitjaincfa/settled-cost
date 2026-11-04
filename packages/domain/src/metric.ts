import { divideRoundedHalfUp } from "./money.js";
import { ledgerTotal, totalsByBasis } from "./ledger.js";
import type {
  BasisAmount,
  CohortInput,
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

export function computeFullyLoadedMetric(input: CohortInput): FullyLoadedMetric {
  const eligibleEpisodes = input.episodes.filter(
    (episode) => episode.cohortId === input.id && episode.agentRuns > 0,
  );
  const settled = eligibleEpisodes.filter((episode) => episode.state === "settled");
  const cohortLedger = input.ledger.filter((line) => line.cohortId === input.id);
  const numeratorMicroUsd = ledgerTotal(cohortLedger);
  const byBasis = totalsByBasis(cohortLedger);
  const basisComposition: BasisAmount[] = [...byBasis.entries()]
    .filter(([, microUsd]) => microUsd !== 0n)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([basis, microUsd]) => ({ basis, microUsd }));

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
    microUsdPerSettledEpisode:
      settled.length === 0 ? null : divideRoundedHalfUp(numeratorMicroUsd, settled.length),
    availability: settled.length === 0 ? "undefined_zero_settled" : "available",
    basis: basisComposition.length <= 1 ? "single" : "composite",
    basisComposition,
    outcomeMaturity: input.outcomeMaturity,
    costMaturity: input.costMaturity,
    gapIds: input.gaps.map(({ id }) => id).sort(),
    handlingBreakdown,
    evidenceBreakdown,
  };
}
