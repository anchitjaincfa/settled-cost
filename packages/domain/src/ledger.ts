import { sumMicroUsd } from "./money.js";
import type { CostBasis, CostLine } from "./types.js";

export function validateLedger(lines: readonly CostLine[]): void {
  const ids = new Set<string>();
  const byId = new Map<string, CostLine>();
  for (const line of lines) {
    if (ids.has(line.id)) throw new Error(`Duplicate ledger line id: ${line.id}`);
    ids.add(line.id);
    byId.set(line.id, line);
    if (line.kind === "reversal") {
      if (!line.reversesLineId) throw new Error(`Reversal ${line.id} must reference a line.`);
      if (line.microUsd >= 0n) throw new Error(`Reversal ${line.id} must be negative.`);
    } else {
      if (line.reversesLineId) throw new Error(`Only reversals may set reversesLineId: ${line.id}`);
      if (line.microUsd < 0n) throw new Error(`Negative line ${line.id} must be an explicit reversal.`);
    }
  }
  const reversedIds = new Set<string>();
  for (const line of lines) {
    if (!line.reversesLineId) continue;
    if (reversedIds.has(line.reversesLineId)) {
      throw new Error(`Ledger line ${line.reversesLineId} is reversed more than once.`);
    }
    reversedIds.add(line.reversesLineId);
    const original = byId.get(line.reversesLineId);
    if (!original) throw new Error(`Reversal ${line.id} references a missing line.`);
    if (original.kind === "reversal") throw new Error("A reversal cannot reverse another reversal.");
    if (line.microUsd !== -original.microUsd) {
      throw new Error(`Reversal ${line.id} must exactly negate ${original.id}.`);
    }
    if (
      line.cohortId !== original.cohortId ||
      line.basis !== original.basis ||
      line.episodeId !== original.episodeId ||
      line.category !== original.category
    ) {
      throw new Error(`Reversal ${line.id} must preserve cohort, episode, category, and basis.`);
    }
    if (line.effectiveAt < original.effectiveAt) {
      throw new Error(`Reversal ${line.id} cannot predate ${original.id}.`);
    }
  }
}

export function ledgerTotal(lines: readonly CostLine[]): bigint {
  validateLedger(lines);
  return sumMicroUsd(lines.map(({ microUsd }) => microUsd));
}

export function totalsByBasis(lines: readonly CostLine[]): ReadonlyMap<CostBasis, bigint> {
  validateLedger(lines);
  const totals = new Map<CostBasis, bigint>();
  for (const line of lines) {
    totals.set(line.basis, (totals.get(line.basis) ?? 0n) + line.microUsd);
  }
  return totals;
}
