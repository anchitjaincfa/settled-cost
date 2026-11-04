import { describe, expect, it } from "vitest";
import {
  computeFullyLoadedMetric,
  validateLedger,
} from "../../../packages/domain/src/index.js";
import { representativeScenario } from "../../../packages/scenarios/src/index.js";
import type { CostLine, Episode } from "../../../packages/domain/src/index.js";

describe("as-of and cohort boundaries", () => {
  it("does not include episodes opened after as-of", () => {
    const base = representativeScenario();
    const futureEpisode = {
      ...base.episodes[0] as Episode,
      id: "future-episode",
      openedAt: "2026-12-01T00:00:00.000Z",
      resolvedAt: "2026-12-01T00:00:00.000Z",
    };
    const metric = computeFullyLoadedMetric({
      ...base,
      episodes: [...base.episodes, futureEpisode],
      gaps: [...base.gaps, {
        id: "future-gap",
        episodeId: futureEpisode.id,
        kind: "missing_usage",
        affectedMicroUsd: null,
        detail: "Future gap must not create an eligible episode.",
      }],
    });
    expect(metric.eligibleEpisodeCount).toBe(24);
  });

  it("rejects a wrong-cohort shared line", () => {
    const base = representativeScenario();
    const shared = base.ledger.find(({ episodeId }) => episodeId === null) as CostLine;
    expect(() => computeFullyLoadedMetric({
      ...base,
      ledger: [...base.ledger, { ...shared, id: "wrong-shared", cohortId: "other" }],
    })).toThrow(/another cohort/);
  });

  it("requires a replacement to follow its reversal", () => {
    const base = representativeScenario();
    const original = base.ledger.find(({ id }) => id === "model-005-original") as CostLine;
    const reversal = base.ledger.find(({ id }) => id === "model-005-reversal") as CostLine;
    const replacement = base.ledger.find(({ id }) => id === "model-005-restated") as CostLine;
    expect(() => validateLedger([
      original,
      reversal,
      { ...replacement, effectiveAt: "2026-10-31T23:59:59.999Z" },
    ])).toThrow(/cannot predate its reversal/);
  });
});
