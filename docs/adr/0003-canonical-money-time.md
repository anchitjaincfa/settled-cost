# ADR 0003: canonical money, time, and determinism

Status: accepted.

- Money is integer micro-USD in domain logic and decimal strings in canonical JSON.
- Allocation uses deterministic largest-remainder rounding.
- Cross-currency totals are prohibited; preview currency is USD.
- Event time is UTC. Elapsed durations are exact. The simulator injects a fixed clock.
- Domain code does not use `Date.now`, `Math.random`, `Intl`, floats for money, I/O, global crypto, or locale sorting.
- Canonical encoding uses code-point key order and a defined Unicode policy.
- Build metadata such as git SHA, run ID, and timestamp is outside the snapshot digest.
