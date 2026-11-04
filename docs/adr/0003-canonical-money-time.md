# ADR 0003: canonical money, time, and determinism

Status: accepted.

- Quantities and rates remain exact rational micro-USD values until ledger posting; posted ledger amounts are integer micro-USD.
- Canonical integer and numerator strings match `^(0|-?[1-9][0-9]*)# ADR 0003: canonical money, time, and determinism

Status: accepted.

- Quantities and rates remain exact rational micro-USD values until ledger posting; posted ledger amounts are integer micro-USD.
; denominator strings match `^[1-9][0-9]*# ADR 0003: canonical money, time, and determinism

Status: accepted.

- Quantities and rates remain exact rational micro-USD values until ledger posting; posted ledger amounts are integer micro-USD.
.
- Unposted rationals are reduced to lowest terms, zero is encoded only as `0/1`, and a rate's billing unit is a separate field.
- Ledger posting uses half-even rounding once and records sub-micro residuals. Allocation uses deterministic largest-remainder rounding; ties break by ascending Unicode code-point order of the recipient's stable ID.
- An allocation period is a declared UTC window; an episode is eligible when first opened inside it. With no eligible recipient, value remains in the visible unassigned pool and the metric is gapped.
- Cross-currency totals are prohibited; preview currency is USD.
- Event time is UTC. Elapsed durations are exact. The simulator injects a fixed clock.
- Domain code does not use `Date.now`, `Math.random`, `Intl`, floats for money, I/O, global crypto, or locale sorting.
- Canonical keys use Unicode code-point order; strings are normalized to NFC before encoding. Hashes use SHA-256 over UTF-8 canonical bytes.
- Build metadata such as git SHA, run ID, and timestamp is outside the snapshot digest.
