const STRICT_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

export function parseInstant(value: string, field: string): number {
  if (!STRICT_INSTANT.test(value)) throw new Error(`Invalid ${field}: ${value}`);
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds) || new Date(milliseconds).toISOString() !== value) {
    throw new Error(`Invalid ${field}: ${value}`);
  }
  return milliseconds;
}
