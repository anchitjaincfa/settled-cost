import { describe, expect, it } from "vitest";
import golden from "../fixtures/truth-goldens.json";
import {
  allocateLargestRemainder,
  canonicalJson,
  computeFullyLoadedMetric,
  formatUsdDecimal,
  ledgerTotal,
  validateLedger,
} from "../../../packages/domain/src/index.js";
import {
  representativeScenario,
  zeroSettledScenario,
} from "../../../packages/scenarios/src/index.js";
import {
  generateCanonicalSnapshot,
  generateSnapshot,
  SnapshotSchema,
} from "../../../packages/snapshot/src/index.js";
import type { CohortInput, CostLine, Episode } from "../../../packages/domain/src/index.js";

describe("truth core", () => {
  it("matches the hand-authored representative golden", () => {
    const scenario = representativeScenario();
    const metric = computeFullyLoadedMetric(scenario);
    expect(scenario.episodes).toHaveLength(golden.expected.episodes);
    expect(scenario.episodes.filter(({ state }) => state === "settled")).toHaveLength(golden.expected.settled);
    expect(scenario.episodes.filter(({ state }) => state === "open")).toHaveLength(golden.expected.open);
    expect(scenario.episodes.filter(({ state }) => state === "failed")).toHaveLength(golden.expected.failed);
    expect(metric.numeratorMicroUsd).toBe(BigInt(golden.expected.numeratorMicroUsd));
    expect(metric.denominatorSettledEpisodes).toBe(golden.expected.denominatorSettledEpisodes);
    expect(metric.microUsdPerSettledEpisode).toBe(BigInt(golden.expected.microUsdPerSettledEpisode));
    expect(Object.fromEntries(metric.basisComposition.map(({ basis, microUsd }) => [basis, microUsd])))
      .toEqual(Object.fromEntries(
        Object.entries(golden.expected.basisCompositionMicroUsd)
          .map(([basis, amount]) => [basis, BigInt(amount)]),
      ));
    expect(metric.basis).toBe("composite");
    expect(metric.origin).toBe("simulated");
    expect(metric.gapIds).toEqual(["gap-unattributed-001", "gap-watermark-001"]);
  });

  it("keeps failed and open episode spend in the numerator", () => {
    const scenario = representativeScenario();
    const metric = computeFullyLoadedMetric(scenario);
    expect(metric.numeratorMicroUsd).toBe(ledgerTotal(scenario.ledger));
    const settledIds = new Set(
      scenario.episodes.filter(({ state }) => state === "settled").map(({ id }) => id),
    );
    const nonSettledSpend = scenario.ledger
      .filter(({ episodeId }) => episodeId !== null && !settledIds.has(episodeId))
      .reduce((sum, { microUsd }) => sum + microUsd, 0n);
    expect(nonSettledSpend).toBeGreaterThan(0n);
  });

  it("derives settlement from resolution, window, as-of, and watermark", () => {
    const scenario = representativeScenario();
    const episode = scenario.episodes[0] as Episode;
    const unripe: CohortInput = {
      ...scenario,
      episodes: [{ ...episode, resolvedAt: "2026-11-02T23:00:00.000Z" }],
      ledger: scenario.ledger.filter((line) => line.episodeId === null || line.episodeId === episode.id),
    };
    expect(computeFullyLoadedMetric(unripe).denominatorSettledEpisodes).toBe(0);
    const uncovered: CohortInput = {
      ...unripe,
      episodes: [{ ...episode, resolvedAt: "2026-10-01T00:00:00.000Z", sourceWatermark: "2026-10-02T00:00:00.000Z" }],
    };
    expect(computeFullyLoadedMetric(uncovered).denominatorSettledEpisodes).toBe(0);
  });

  it("rejects duplicate episode revisions and unknown ledger references", () => {
    const scenario = representativeScenario();
    expect(() => computeFullyLoadedMetric({
      ...scenario,
      episodes: [...scenario.episodes, scenario.episodes[0] as Episode],
    })).toThrow(/Duplicate episode/);
    expect(() => computeFullyLoadedMetric({
      ...scenario,
      ledger: [...scenario.ledger, { ...scenario.ledger[0] as CostLine, id: "bad-ref", episodeId: "missing" }],
    })).toThrow(/unknown episode/);
  });

  it("excludes zero-run episode direct cost from the metric population", () => {
    const scenario = representativeScenario();
    const first = scenario.episodes[0] as Episode;
    const metric = computeFullyLoadedMetric({
      ...scenario,
      episodes: scenario.episodes.map((episode) =>
        episode.id === first.id ? { ...episode, agentRuns: 0 } : episode,
      ),
    });
    const excluded = scenario.ledger
      .filter(({ episodeId }) => episodeId === first.id)
      .reduce((sum, { microUsd }) => sum + microUsd, 0n);
    expect(metric.numeratorMicroUsd).toBe(ledgerTotal(scenario.ledger) - excluded);
    expect(metric.eligibleEpisodeCount).toBe(23);
  });

  it("renders zero settled as undefined rather than zero or infinity", () => {
    const metric = computeFullyLoadedMetric(zeroSettledScenario());
    expect(metric.availability).toBe("undefined_zero_settled");
    expect(metric.microUsdPerSettledEpisode).toBeNull();
    expect(metric.numeratorMicroUsd).toBeGreaterThan(0n);
  });

  it("marks missing unknown cost as an unavailable lower bound", () => {
    const scenario = representativeScenario();
    const episode = scenario.episodes[0] as Episode;
    const metric = computeFullyLoadedMetric({
      ...scenario,
      episodes: [episode],
      ledger: [],
      gaps: [{
        id: "missing-cost",
        episodeId: episode.id,
        kind: "missing_usage",
        affectedMicroUsd: null,
        detail: "No usage record.",
      }],
    });
    expect(metric.availability).toBe("undefined_no_cost_data");
    expect(metric.numeratorCompleteness).toBe("lower_bound");
    expect(metric.basis).toBe("none");
  });

  it("rejects double, partial, and cross-episode reversals", () => {
    const scenario = representativeScenario();
    const original = scenario.ledger.find(({ id }) => id === "model-005-original") as CostLine;
    const valid = scenario.ledger.find(({ id }) => id === "model-005-reversal") as CostLine;
    expect(() => validateLedger([...scenario.ledger, { ...valid, id: "second-reversal" }]))
      .toThrow(/more than once/);
    expect(() => validateLedger([...scenario.ledger.filter(({ id }) => id !== valid.id), {
      ...valid,
      id: "partial",
      microUsd: -1n,
    }])).toThrow(/exactly negate/);
    expect(() => validateLedger([...scenario.ledger.filter(({ id }) => id !== valid.id), {
      ...valid,
      id: "moved",
      episodeId: "episode-006",
    }])).toThrow(/preserve cohort, episode/);
    expect(original.microUsd).toBe(150_000n);
  });

  it("allocates every micro-dollar deterministically and rejects duplicate IDs", () => {
    const allocation = allocateLargestRemainder(10n, [
      { id: "β", weight: 1n },
      { id: "a", weight: 1n },
      { id: "ä", weight: 1n },
    ]);
    expect(allocation.reduce((sum, line) => sum + line.microUsd, 0n)).toBe(10n);
    expect(allocation[0]).toEqual({ id: "a", microUsd: 4n });
    expect(() => allocateLargestRemainder(3n, [
      { id: "a", weight: 1n },
      { id: "a", weight: 1n },
    ])).toThrow(/Duplicate allocation/);
  });

  it("formats money without floating point", () => {
    expect(formatUsdDecimal(485_526n)).toBe("0.485526");
    expect(formatUsdDecimal(-1_000_001n)).toBe("-1.000001");
  });

  it("canonicalizes plain objects and rejects bigint or special objects", () => {
    expect(canonicalJson({ z: 1, a: ["x", true] })).toBe('{"a":["x",true],"z":1}');
    expect(() => canonicalJson({ amount: 1n })).toThrow(/decimal strings/);
    expect(() => canonicalJson(new Date())).toThrow(/plain objects/);
    expect(() => canonicalJson(new Map())).toThrow(/plain objects/);
  });

  it("generates a deterministic schema-valid public snapshot", () => {
    const first = generateSnapshot();
    const second = generateSnapshot();
    expect(SnapshotSchema.safeParse(first).success).toBe(true);
    expect(generateCanonicalSnapshot()).toBe(generateCanonicalSnapshot());
    expect(first).toEqual(second);
    expect(first.metric.numeratorUsd).toBe("9.225000");
    expect(first.metric.usdPerSettledEpisode).toBe("0.485526");
    expect(first.origin).toBe("simulated");
    expect(first.gaps).toHaveLength(2);
    expect(first.limitations).toHaveLength(3);
  });
});
