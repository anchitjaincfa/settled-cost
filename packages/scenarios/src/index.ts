import type {
  CohortInput,
  CostLine,
  Episode,
  Gap,
  HandlingMode,
  OutcomeEvidence,
} from "../../domain/src/index.js";

const FIXED_AS_OF = "2026-11-03T00:00:00.000Z";
const FIXED_WATERMARK = "2026-11-03T00:00:00.000Z";
const COHORT_ID = "support-2026-10";

function episodeState(index: number): Episode["state"] {
  if (index % 7 === 0) return "open";
  if (index % 11 === 0) return "failed";
  return "settled";
}

function handlingMode(index: number): HandlingMode {
  if (index % 3 === 0) return "autonomous";
  if (index % 3 === 1) return "human_assisted";
  return "escalated_to_human";
}

function outcomeEvidence(index: number): OutcomeEvidence {
  if (index % 8 === 0) return "timeout";
  if (index % 4 === 0) return "assumed";
  return "confirmed";
}

function isoDay(day: number): string {
  return `2026-10-${String(day).padStart(2, "0")}T12:00:00.000Z`;
}

function makeEpisode(index: number): Episode {
  const state = episodeState(index);
  return {
    id: `episode-${String(index).padStart(3, "0")}`,
    cohortId: COHORT_ID,
    openedAt: isoDay(index),
    state,
    resolvedAt: state === "settled" ? isoDay(index) : null,
    sourceWatermark: FIXED_WATERMARK,
    agentRuns: index % 5 === 0 ? 3 : index % 3 === 0 ? 2 : 1,
    handlingMode: handlingMode(index),
    outcomeEvidence: outcomeEvidence(index),
    sourceAssurance: "simulated",
    revision: index === 5 ? 2 : 1,
    qualifyingReopens: index === 5 ? 1 : 0,
    postSettlementRecurrences: index === 13 ? 1 : 0,
  };
}

function makeDirectLines(index: number, episodeId: string): CostLine[] {
  const effectiveAt = isoDay(index);
  const lines: CostLine[] = [];
  const modelAmount = 100_000n + BigInt(index) * 10_000n;
  if (index === 5) {
    lines.push(
      {
        id: "model-005-original",
        cohortId: COHORT_ID,
        episodeId,
        category: "model",
        basis: "list_estimate",
        kind: "accrual",
        microUsd: modelAmount,
        effectiveAt,
      },
      {
        id: "model-005-reversal",
        cohortId: COHORT_ID,
        episodeId,
        category: "model",
        basis: "list_estimate",
        kind: "reversal",
        microUsd: -modelAmount,
        effectiveAt: "2026-11-01T00:00:00.000Z",
        reversesLineId: "model-005-original",
      },
      {
        id: "model-005-restated",
        cohortId: COHORT_ID,
        episodeId,
        category: "model",
        basis: "list_estimate",
        kind: "accrual",
        microUsd: modelAmount + 5_000n,
        effectiveAt: "2026-11-01T00:00:00.000Z",
        replacesLineId: "model-005-original",
      },
    );
  } else {
    lines.push({
      id: `model-${String(index).padStart(3, "0")}`,
      cohortId: COHORT_ID,
      episodeId,
      category: "model",
      basis: "list_estimate",
      kind: "accrual",
      microUsd: modelAmount,
      effectiveAt,
    });
  }
  lines.push({
    id: `tool-${String(index).padStart(3, "0")}`,
    cohortId: COHORT_ID,
    episodeId,
    category: "tool",
    basis: "list_estimate",
    kind: "accrual",
    microUsd: 20_000n + BigInt(index) * 1_000n,
    effectiveAt,
  });
  const mode = handlingMode(index);
  const labor = mode === "autonomous" ? 0n : mode === "human_assisted" ? 50_000n : 120_000n;
  if (labor > 0n) {
    lines.push({
      id: `labor-${String(index).padStart(3, "0")}`,
      cohortId: COHORT_ID,
      episodeId,
      category: "labor",
      basis: "assumed_rate",
      kind: "accrual",
      microUsd: labor,
      effectiveAt,
    });
  }
  return lines;
}

export function representativeScenario(): CohortInput {
  const episodes = Array.from({ length: 24 }, (_, offset) => makeEpisode(offset + 1));
  const direct = episodes.flatMap((episode, offset) => makeDirectLines(offset + 1, episode.id));
  const shared: readonly CostLine[] = [
    {
      id: "shared-platform-october",
      cohortId: COHORT_ID,
      episodeId: null,
      category: "shared",
      basis: "invoice_allocated",
      kind: "allocation",
      microUsd: 1_200_000n,
      effectiveAt: "2026-10-31T23:59:59.000Z",
    },
    {
      id: "unattributed-provider-october",
      cohortId: COHORT_ID,
      episodeId: null,
      category: "unattributed",
      basis: "invoice_allocated",
      kind: "allocation",
      microUsd: 480_000n,
      effectiveAt: "2026-10-31T23:59:59.000Z",
    },
  ];
  const gaps: readonly Gap[] = [
    {
      id: "gap-unattributed-001",
      episodeId: null,
      kind: "unattributed_cost",
      affectedMicroUsd: 480_000n,
      detail: "Simulated provider spend could not be joined to an episode and is visibly allocated.",
    },
    {
      id: "gap-watermark-001",
      episodeId: null,
      kind: "source_watermark",
      affectedMicroUsd: null,
      detail: "Three open episodes remain outside the settled denominator.",
    },
  ];

  return {
    id: COHORT_ID,
    origin: "simulated",
    policy: {
      id: "support-settlement-v1-7d",
      reopenWindowHours: 168,
      includesAgentTouchedOnly: true,
    },
    asOf: FIXED_AS_OF,
    outcomeMaturity: "provisional",
    costMaturity: "estimated",
    episodes,
    ledger: [...direct, ...shared],
    gaps,
  };
}

export function zeroSettledScenario(): CohortInput {
  const base = representativeScenario();
  return {
    ...base,
    id: "support-zero-settled",
    episodes: base.episodes.map((episode) => ({
      ...episode,
      cohortId: "support-zero-settled",
      state: "open" as const,
      resolvedAt: null,
    })),
    ledger: base.ledger.map((line) => ({ ...line, cohortId: "support-zero-settled" })),
    gaps: base.gaps.map((gap) =>
      gap.id === "gap-watermark-001"
        ? { ...gap, detail: "All 24 episodes remain outside the settled denominator." }
        : gap,
    ),
    outcomeMaturity: "provisional",
  };
}
