export const MICRO_USD_PER_USD = 1_000_000n;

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
  const totalWeight = sumMicroUsd(targets.map(({ weight }) => {
    if (weight < 0n) throw new RangeError("Allocation weights cannot be negative.");
    return weight;
  }));
  if (totalWeight === 0n) throw new RangeError("At least one allocation weight must be positive.");

  const working = targets.map(({ id, weight }) => ({
    id,
    quotient: (totalMicroUsd * weight) / totalWeight,
    remainder: (totalMicroUsd * weight) % totalWeight,
  }));
  let remaining = totalMicroUsd - sumMicroUsd(working.map(({ quotient }) => quotient));
  const ranked = [...working].sort((a, b) =>
    a.remainder === b.remainder
      ? a.id.localeCompare(b.id)
      : a.remainder > b.remainder ? -1 : 1,
  );
  const bonus = new Set(ranked.slice(0, Number(remaining)).map(({ id }) => id));
  remaining -= BigInt(bonus.size);
  if (remaining !== 0n) throw new Error("Largest-remainder allocation did not conserve value.");
  return working
    .map(({ id, quotient }) => ({ id, microUsd: quotient + (bonus.has(id) ? 1n : 0n) }))
    .sort((a, b) => a.id.localeCompare(b.id));
}
