# Agent instructions

These instructions apply to all repository work.

## Truth and claims

1. Never present simulated data as live, production, representative, benchmark, or customer-derived.
2. Do not use "verified outcome", "actual job cost", "proof of work", or "confidence score" in product copy. Use the narrower terms in the metric spec.
3. A processing attestation proves recomputation from named inputs and rules only. It does not prove input truth, completeness, service quality, or independent review.
4. Every rendered financial metric must carry origin, basis composition, outcome maturity, cost maturity, assurance, and gaps.
5. Unknown usage or pricing is a gap, never zero.
6. Ratio metrics are recomputed from sums, never averaged.
7. Truth goldens are hand-owned and may not be updated by regeneration workflows.

## Architecture

- Domain code is pure: no I/O, wall clock, randomness, locale APIs, floats for money, global crypto, or implicit time zone.
- Pricing uses exact rational micro-USD until posting; posted ledger money is integer micro-USD. Canonical numeric values are strings.
- UTC timestamps and an injected clock are mandatory.
- The public preview must remain statically exportable with no runtime functions, forms, cookies, analytics, third-party scripts, or customer data.
- Simulated and future live origins are different deployments and schemas, not a runtime toggle.

## Delivery

- Do not clone or write project files locally. Use GitHub APIs and remote workflows.
- Pin third-party actions to full commit SHAs.
- Treat current GitHub Free private-repository controls as procedural unless a capability probe proves enforcement.
- Claude reviews each step against an exact head SHA. A later commit invalidates the review. Store review evidence outside the reviewed tree.
- Do not claim a human approval occurred. Owner promotion remains an explicit manual gate.
