import { describe, expect, it } from "vitest";
import {
  computeFullyLoadedMetric,
  validateLedger,
} from "../../../packages/domain/src/index.js";
import { representativeScenario } from "../../../packages/scenarios/src/index.js";
import type { CohortInput, CostLine, Episode } from "../../../packages/domain/src/index.js";

function singleEpisodeInput(): CohortInput {
  const base = representativeScenario();
  const episode = base.episodes[0] as Episode;
  return {
    ...base,
    episodes: [episode],
    ledger: base.ledger.filter((line) => line.episodeId === null || line.episodeId === episode.id),
  };
}

describe("adversarial truth-core cases", () => {
  it("settles only at the exact covered policy deadline", () => {
    const base = singleEpisodeInput();
    const episode = base.episodes[0] as Episode;
    const exact = {
      ...episode,
      state: "settled" as const,
      resolvedAt: "2026-10-01T12:00:00.000Z",
      sourceWatermark: "2026-10-08T12:00:00.000Z",
    };
    expect(computeFullyLoadedMetric({
      ...base,
      asOf: "2026-10-08T12:00:00.000Z",
      episodes: [exact],
    }).denominatorSettledEpisodes).toBe(1);
    expect(computeFullyLoadedMetric({
      ...base,
      asOf: "2026-10-08T11:59:59.999Z",
      episodes: [exact],
    }).denominatorSettledEpisodes).toBe(0);
    expect(computeFullyLoadedMetric({
      ...base,
      asOf: "2026-10-08T12:00:00.000Z",
      episodes: [{ ...exact, sourceWatermark: "2026-10-08T11:59:59.999Z" }],
    }).denominatorSettledEpisodes).toBe(0);
  });

  it("does not include future ledger effects in an as-of result", () => {
    const base = singleEpisodeInput();
    const baseline = computeFullyLoadedMetric(base);
    const future: CostLine = {
      id: "future-shared",
      cohortId: base.id,
      episodeId: null,
      category: "shared",
      basis: "list_estimate",
      kind: "accrual",
      microUsd: 9_999_999n,
      effectiveAt: "2026-12-01T00:00:00.000Z",
    };
    expect(computeFullyLoadedMetric({
      ...base,
      ledger: [...base.ledger, future],
    }).numeratorMicroUsd).toBe(baseline.numeratorMicroUsd);
  });

  it("rejects cross-cohort direct lines instead of silently dropping them", () => {
    const base = singleEpisodeInput();
    const direct = base.ledger.find((line) => line.episodeId !== null) as CostLine;
    expect(() => computeFullyLoadedMetric({
      ...base,
      ledger: [...base.ledger, { ...direct, id: "wrong-cohort", cohortId: "other" }],
    })).toThrow(/another cohort/);
  });

  it("treats known and unknown missing-cost gaps as lower bounds", () => {
    const base = singleEpisodeInput();
    const episode = base.episodes[0] as Episode;
    for (const amount of [5_000n, null] as const) {
      const metric = computeFullyLoadedMetric({
        ...base,
        ledger: [],
        gaps: [{
          id: `gap-${amount === null ? "unknown" : "known"}`,
          episodeId: episode.id,
          kind: "missing_usage",
          affectedMicroUsd: amount,
          detail: "Usage is absent.",
        }],
      });
      expect(metric.numeratorCompleteness).toBe("lower_bound");
      expect(metric.availability).toBe("undefined_no_cost_data");
      expect(metric.microUsdPerSettledEpisode).toBeNull();
    }
  });

  it("rejects fully reversed direct cost without a linked gap", () => {
    const base = singleEpisodeInput();
    const episode = base.episodes[0] as Episode;
    const original: CostLine = {
      id: "only-cost",
      cohortId: base.id,
      episodeId: episode.id,
      category: "model",
      basis: "list_estimate",
      kind: "accrual",
      microUsd: 100n,
      effectiveAt: "2026-10-01T00:00:00.000Z",
    };
    const reversal: CostLine = {
      ...original,
      id: "only-cost-reversal",
      kind: "reversal",
      microUsd: -100n,
      effectiveAt: "2026-10-02T00:00:00.000Z",
      reversesLineId: original.id,
    };
    expect(() => computeFullyLoadedMetric({
      ...base,
      ledger: [original, reversal],
      gaps: [],
    })).toThrow(/neither net direct cost/);
  });

  it("uses strict UTC instants for ledger ordering", () => {
    const base = representativeScenario();
    const original = base.ledger.find(({ id }) => id === "model-005-original") as CostLine;
    const reversal = base.ledger.find(({ id }) => id === "model-005-reversal") as CostLine;
    expect(() => validateLedger([
      original,
      { ...reversal, effectiveAt: "2026-11-01T02:00:00+05:00" },
    ])).toThrow(/Invalid effectiveAt/);
    expect(() => validateLedger([
      original,
      { ...reversal, effectiveAt: "not-a-date" },
    ])).toThrow(/Invalid effectiveAt/);
  });

  it("requires replacements to target a uniquely reversed original", () => {
    const base = representativeScenario();
    const replacement = base.ledger.find(({ id }) => id === "model-005-restated") as CostLine;
    expect(() => validateLedger([replacement])).toThrow(/invalid line/);
    const withoutReversal = base.ledger.filter(({ id }) => id !== "model-005-reversal");
    expect(() => validateLedger(withoutReversal)).toThrow(/requires an explicit reversal/);
    expect(() => validateLedger([
      ...base.ledger,
      { ...replacement, id: "duplicate-replacement" },
    ])).toThrow(/replaced more than once/);
  });
});
