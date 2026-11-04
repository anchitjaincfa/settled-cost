# Normative metric specification

Status: normative for the simulated preview.

## Vocabulary

- **Job:** a class of work, such as resolving a support request.
- **Episode:** one customer issue across linked tickets, agent runs, retries, and human handoffs.
- **Run:** one agent execution.
- **Trace:** the steps within a run.
- **Reported outcome:** an event supplied by a source with a displayed assurance tier. It is not independent proof that the real-world outcome is true.
- **Settled episode:** a reported resolved episode whose reopen deadline has elapsed and whose outcome source watermark covers that deadline.
- **Cost maturity:** whether every required cost source for the cohort is closed or explicitly gapped.

## Canonical cohort

A cohort is the set of in-scope episodes first opened within a UTC window under one policy version. An in-scope episode has at least one agent run. Human-only episodes are not included.

Each cost line belongs to exactly one cohort or to a visible unassigned pool.

## Headline formula

```text
fully_loaded_cost_per_settled_resolution(cohort, policy, snapshot) =
  (
    all direct costs for cohort episodes in every state
    + cohort allocation of shared cost
    + cohort allocation of unattributed cost
  )
  / count(settled episodes in cohort)
```

If the denominator is zero, the metric is **undefined**, never zero or infinity.

Break out episodes as autonomous, human-assisted, and escalated-to-human. Break out resolution evidence as confirmed, assumed, and timeout-derived. The headline always discloses these compositions.

## Qualifying reopens

- A reopen whose event time is on or before the deadline qualifies as an in-window reopen.
- If it arrives after a source watermark already claimed coverage, it un-settles the episode and appends a restatement.
- A reopen whose event time is after the deadline is a post-settlement recurrence. The prior episode remains settled and recurrence is reported separately.
- A linked new ticket may qualify. Unlinked new tickets cannot be inferred into the episode and remain a disclosed limitation.

## Cost components and bases

Components: model, metered tool, role-level labor, shared platform, vendor outcome fee, and unattributed.

Bases: list estimate, contract estimate, provider reported, invoice allocated, and assumed rate.

A displayed total may be single-basis or a labeled composite. Composite totals disclose the amount and share of every basis plus the weakest basis. Direct and allocated cost are separate. No implicit FX is permitted; preview currency is USD only.

Money is integer micro-USD internally. Canonical JSON represents money as decimal strings. Allocation uses deterministic largest-remainder rounding and conserves exactly.

## Maturity, gaps, and assurance

Outcome maturity and cost maturity are independent. A total also carries:

- origin: simulated, test, or future live;
- assurance tier: simulated, manual, customer API, or system-of-record signed;
- gaps: missing usage, unknown price, orphan operation, no outcome, incomplete watermark, unreconciled period, or unexplained invoice residual;
- as-of time, cohort window, policy version, ruleset version, and revision.

A missing amount is a gap, not zero. Scenario ranges are deterministic bounds, not statistical confidence intervals.

## Restatements and receipts

Facts and ledger entries are immutable. Corrections append reversals, allocations, variances, or restatements. A receipt is a processing attestation: named outputs were recomputed from named inputs under named versions. It does not attest input truth, completeness, outcome quality, or independent review. A correction issues a superseding receipt while the prior receipt remains valid for its own bytes.
