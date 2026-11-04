# Truth core specification

Status: implemented for the simulated preview. This document is normative for version 1.

## Canonical cohort

A cohort is the set of in-scope episodes first opened in a fixed window. Only episodes with at least one agent run enter the denominator or the direct-cost population.

```text
fully loaded cost per settled resolution =
  (all direct costs of cohort episodes in any state
   + allocated shared cost
   + allocated unattributed cost)
  / settled episodes in the cohort
```

A zero denominator is undefined, never zero or infinity. Ratios are recomputed from sums and are never averaged.

## Settlement

An episode is settled only after a reported resolution, its versioned reopen window has elapsed, and the source watermark covers the deadline.

- A reopen whose event time is on or before the deadline is qualifying. If received after settlement, it appends a restatement.
- A reopen whose event time is after the deadline is a post-settlement recurrence. It does not rewrite the settled episode.
- Linked replacement tickets count as reopens. Unlinked tickets remain a declared limitation.
- Outcome maturity and cost maturity are separate axes.

## Cost and provenance

Money is integer micro-USD in the domain and six-place decimal strings at the JSON boundary. Every cost line names a basis. Composite totals are allowed only with a visible basis breakdown. Failed, open, and unattributed cost remains in the numerator.

Facts and ledger lines are append-only. Corrections append an exact reversal and a replacement. An unknown amount is a gap, never a silent zero.

## Preview assurance

All preview data is simulated. The snapshot and recomputation bundle demonstrate that the named rules deterministically produce the displayed outputs. They do not prove that inputs are complete, truthful, third-party verified, or representative of industry benchmarks.

## Toolchain

The packages target stable TypeScript 5.x language features and do not require TypeScript 7 preview behavior. Zod 4.6.7 validates the public snapshot boundary. Runtime arithmetic is BigInt-only on money paths.
