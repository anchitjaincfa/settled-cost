import { sumMicroUsd } from "./money.js";
import { parseInstant } from "./time.js";
import type { CostBasis, CostLine } from "./types.js";

export function validateLedger(lines: readonly CostLine[]): void {
  const ids = new Set<string>();
  const byId = new Map<string, CostLine>();
  for (const line of lines) {
    if (ids.has(line.id)) throw new Error(`Duplicate ledger line id: ${line.id}`);
    ids.add(line.id);
    byId.set(line.id, line);
    parseInstant(line.effectiveAt, `effectiveAt for ${line.id}`);
    if (line.kind === "reversal") {
      if (!line.reversesLineId) throw new Error(`Reversal ${line.id} must reference a line.`);
      if (line.replacesLineId) throw new Error(`Reversal ${line.id} cannot replace a line.`);
      if (line.microUsd >= 0n) throw new Error(`Reversal ${line.id} must be negative.`);
    } else {
      if (line.reversesLineId) throw new Error(`Only reversals may set reversesLineId: ${line.id}`);
      if (line.microUsd < 0n) throw new Error(`Negative line ${line.id} must be an explicit reversal.`);
    }
  }

  const reversedIds = new Set<string>();
  const reversalByOriginal = new Map<string, CostLine>();
  for (const line of lines) {
    if (!line.reversesLineId) continue;
    if (reversedIds.has(line.reversesLineId)) {
      throw new Error(`Ledger line ${line.reversesLineId} is reversed more than once.`);
    }
    reversedIds.add(line.reversesLineId);
    reversalByOriginal.set(line.reversesLineId, line);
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
    if (
      parseInstant(line.effectiveAt, `effectiveAt for ${line.id}`) <
      parseInstant(original.effectiveAt, `effectiveAt for ${original.id}`)
    ) {
      throw new Error(`Reversal ${line.id} cannot predate ${original.id}.`);
    }
  }

  const replacedIds = new Set<string>();
  for (const line of lines) {
    if (!line.replacesLineId) continue;
    if (line.kind === "reversal") throw new Error(`Reversal ${line.id} cannot be a replacement.`);
    if (replacedIds.has(line.replacesLineId)) {
      throw new Error(`Ledger line ${line.replacesLineId} is replaced more than once.`);
    }
    replacedIds.add(line.replacesLineId);
    const original = byId.get(line.replacesLineId);
    if (!original || original.kind === "reversal") {
      throw new Error(`Replacement ${line.id} references an invalid line.`);
    }
    const reversal = reversalByOriginal.get(original.id);
    if (!reversal) {
      throw new Error(`Replacement ${line.id} requires an explicit reversal of ${original.id}.`);
    }
    if (
      line.cohortId !== original.cohortId ||
      line.episodeId !== original.episodeId ||
      line.category !== original.category
    ) {
      throw new Error(`Replacement ${line.id} must preserve cohort, episode, and category.`);
    }
    if (
      parseInstant(line.effectiveAt, `effectiveAt for ${line.id}`) <
      parseInstant(reversal.effectiveAt, `effectiveAt for ${reversal.id}`)
    ) {
      throw new Error(`Replacement ${line.id} cannot predate its reversal ${reversal.id}.`);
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
