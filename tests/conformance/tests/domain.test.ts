import { describe, expect, it } from "vitest";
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

const GOLDEN = {
  episodes: 24,
  settled: 19,
  open: 3,
  failed: 2,
  numeratorMicroUsd: 9_225_000n,
  denominatorSettledEpisodes: 19,
  microUsdPerSettledEpisode: 485_526n,
  basis: {
    assumed_rate: 1_360_000n,
    invoice_allocated: 1_680_000n,
    list_estimate: 6_185_000n,
  },
} as const;

describe("truth core", () => {
  it("matches the hand-authored representative golden", () => {
    const scenario = representativeScenario();
    const metric = computeFullyLoadedMetric(scenario);
    expect(scenario.episodes).toHaveLength(GOLDEN.episodes);
    expect(scenario.episodes.filter(({ state }) => state === "settled")).toHaveLength(GOLDEN.settled);
    expect(scenario.episodes.filter(({ state }) => state === "open")).toHaveLength(GOLDEN.open);
    expect(scenario.episodes.filter(({ state }) => state === "failed")).toHaveLength(GOLDEN.failed);
    expect(metric.numeratorMicroUsd).toBe(GOLDEN.numeratorMicroUsd);
    expect(metric.denominatorSettledEpisodes).toBe(GOLDEN.denominatorSettledEpisodes);
    expect(metric.microUsdPerSettledEpisode).toBe(GOLDEN.microUsdPerSettledEpisode);
    expect(Object.fromEntries(metric.basisComposition.map(({ basis, microUsd }) => [basis, microUsd])))
      .toEqual(GOLDEN.basis);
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

  it("renders zero settled as undefined rather than zero or infinity", () => {
    const metric = computeFullyLoadedMetric(zeroSettledScenario());
    expect(metric.availability).toBe("undefined_zero_settled");
    expect(metric.microUsdPerSettledEpisode).toBeNull();
    expect(metric.numeratorMicroUsd).toBeGreaterThan(0n);
  });

  it("validates explicit immutable reversals", () => {
    const scenario = representativeScenario();
    expect(() => validateLedger(scenario.ledger)).not.toThrow();
    expect(scenario.ledger.find(({ id }) => id === "model-005-reversal")?.microUsd).toBe(-150_000n);
  });

  it("allocates every micro-dollar deterministically", () => {
    const allocation = allocateLargestRemainder(10n, [
      { id: "b", weight: 1n },
      { id: "a", weight: 1n },
      { id: "c", weight: 1n },
    ]);
    expect(allocation).toEqual([
      { id: "a", microUsd: 4n },
      { id: "b", microUsd: 3n },
      { id: "c", microUsd: 3n },
    ]);
    expect(allocation.reduce((sum, line) => sum + line.microUsd, 0n)).toBe(10n);
  });

  it("formats money without floating point", () => {
    expect(formatUsdDecimal(485_526n)).toBe("0.485526");
    expect(formatUsdDecimal(-1_000_001n)).toBe("-1.000001");
  });

  it("canonicalizes object keys and rejects bigint", () => {
    expect(canonicalJson({ z: 1, a: ["x", true] })).toBe('{"a":["x",true],"z":1}');
    expect(() => canonicalJson({ amount: 1n })).toThrow(/decimal strings/);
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
    expect(first.limitations).toHaveLength(3);
  });
});
