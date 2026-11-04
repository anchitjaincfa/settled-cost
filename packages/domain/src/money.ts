export const MICRO_USD_PER_USD = 1_000_000n;

export function codeUnitCompare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function assertMicroUsd(value: bigint): bigint {
  if (typeof value !== "bigint") {
    throw new TypeError("Money must be represented as bigint micro-USD.");
  }
  return value;
}

export function sumMicroUsd(values: readonly bigint[]): bigint {
  return values.reduce((sum, value) => sum + assertMicroUsd(value), 0n);
}

export function divideRoundedHalfUp(numerator: bigint, denominator: number): bigint {
  if (!Number.isSafeInteger(denominator) || denominator <= 0) {
    throw new RangeError("Denominator must be a positive safe integer.");
  }
  const divisor = BigInt(denominator);
  const sign = numerator < 0n ? -1n : 1n;
  const absolute = numerator * sign;
  return sign * ((absolute + divisor / 2n) / divisor);
}

export function formatUsdDecimal(microUsd: bigint): string {
  const sign = microUsd < 0n ? "-" : "";
  const absolute = microUsd < 0n ? -microUsd : microUsd;
  const dollars = absolute / MICRO_USD_PER_USD;
  const fraction = (absolute % MICRO_USD_PER_USD).toString().padStart(6, "0");
  return `${sign}${dollars}.${fraction}`;
}

export interface AllocationTarget {
  readonly id: string;
  readonly weight: bigint;
}

export interface Allocation {
  readonly id: string;
  readonly microUsd: bigint;
}

export function allocateLargestRemainder(
  totalMicroUsd: bigint,
  targets: readonly AllocationTarget[],
): readonly Allocation[] {
  if (totalMicroUsd < 0n) throw new RangeError("Allocate positive amounts, then reverse explicitly.");
  if (targets.length === 0) {
    if (totalMicroUsd === 0n) return [];
    throw new RangeError("Cannot allocate a non-zero amount without targets.");
  }
  const ids = new Set<string>();
  for (const { id } of targets) {
    if (ids.has(id)) throw new Error(`Duplicate allocation target id: ${id}`);
    ids.add(id);
  }
  const totalWeight = sumMicroUsd(targets.map(({ weight }) => {
    if (weight < 0n) throw new RangeError("Allocation weights cannot be negative.");
    return weight;
  }));
  if (totalWeight === 0n) throw new RangeError("At least one allocation weight must be positive.");

  const working = targets.map(({ id, weight }, index) => ({
    id,
    index,
    quotient: (totalMicroUsd * weight) / totalWeight,
    remainder: (totalMicroUsd * weight) % totalWeight,
  }));
  const floorTotal = sumMicroUsd(working.map(({ quotient }) => quotient));
  const bonusCount = Number(totalMicroUsd - floorTotal);
  const ranked = [...working].sort((a, b) =>
    a.remainder === b.remainder
      ? codeUnitCompare(a.id, b.id)
      : a.remainder > b.remainder ? -1 : 1,
  );
  const bonusIndexes = new Set(ranked.slice(0, bonusCount).map(({ index }) => index));
  const result = working
    .map(({ id, index, quotient }) => ({
      id,
      microUsd: quotient + (bonusIndexes.has(index) ? 1n : 0n),
    }))
    .sort((a, b) => codeUnitCompare(a.id, b.id));
  if (sumMicroUsd(result.map(({ microUsd }) => microUsd)) !== totalMicroUsd) {
    throw new Error("Largest-remainder allocation did not conserve value.");
  }
  return result;
}
