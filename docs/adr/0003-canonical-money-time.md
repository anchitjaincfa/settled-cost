# ADR 0003: canonical money, time, and determinism

Status: accepted.

- Quantities and rates remain exact rational micro-USD values until ledger posting; posted ledger amounts are integer micro-USD.
- Canonical wire integers are base-10 strings matching `^-?[0-9]+$`; unposted rationals use explicit numerator and denominator strings.
- Ledger posting uses half-even rounding once and records sub-micro residuals. Allocation uses deterministic largest-remainder rounding.
- Cross-currency totals are prohibited; preview currency is USD.
- Event time is UTC. Elapsed durations are exact. The simulator injects a fixed clock.
- Domain code does not use `Date.now`, `Math.random`, `Intl`, floats for money, I/O, global crypto, or locale sorting.
- Canonical keys use Unicode code-point order; strings are normalized to NFC before encoding. Hashes use SHA-256 over UTF-8 canonical bytes.
- Build metadata such as git SHA, run ID, and timestamp is outside the snapshot digest.
