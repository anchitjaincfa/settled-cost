# Normative metric specification

Status: normative for the simulated preview.

## Vocabulary

- **Job:** a class of work, such as resolving a support request.
- **Episode:** one customer issue across linked tickets, agent runs, retries, and human handoffs.
- **Run:** one agent execution.
- **Trace:** the steps within a run.
- **Reported outcome:** an event supplied by a source with a displayed assurance tier. It is not independent proof that the real-world outcome is true.
- **Confirmed resolution:** an explicit resolved event from the configured outcome source.
- **Assumed resolution:** a closure inferred from another automation signal; it never enters the headline denominator.
- **Timeout-derived closure:** inactivity past a policy duration; it never settles an episode and never enters the denominator.
- **Settled episode:** a confirmed resolution whose reopen deadline has elapsed and whose outcome-source watermark covers that deadline.
- **Cost maturity:** whether every required cost source for the cohort is closed or explicitly gapped.

## Canonical cohort

A cohort is the set of in-scope episodes first opened within a UTC window under one policy version. An in-scope episode has at least one agent run. Human-only episodes are not included.

A source cost line belongs to exactly one episode, one cohort pool, or a visible unassigned pool. Allocation entries—not mutation—move a disclosed share from a pool into a cohort.

## Headline formula

```text
fully_loaded_cost_per_settled_resolution(cohort, policy, snapshot) =
  (
    all direct costs for cohort episodes in every state
    + allocated shared cost
    + allocated unattributed cost
  )
  / count(confirmed settled episodes in cohort)
```

If the denominator is zero, the metric is **undefined**, never zero or infinity. If any policy-required cost component has unknown usage, price, or rate, the headline is **gapped** and has no final total. Known spend may appear only as a labeled partial amount and bound.

Break out episodes as autonomous, human-assisted, and escalated-to-human. Assumed and timeout-derived closures are shown separately and do not enter the headline. A confirmed-only ratio is therefore the headline, not an optional secondary view.

## Allocation policies

Allocation is versioned and displayed with the metric.

Preview policy v1:

- the accounting period is a declared UTC window in the policy version;
- an episode belongs to that accounting period when it was first opened within the window;
- shared platform cost is allocated equally across those in-scope episodes;
- unattributed provider cost is allocated across cohorts in proportion to their known provider-reported model cost;
- if there is no eligible episode, or the proportional driver is zero or incomplete, the amount stays in the visible unassigned pool and the headline is gapped;
- largest-remainder ties break by ascending Unicode code-point order of the recipient's stable ID;
- allocations plus remaining pool residual equal the source pool exactly.

Filtered views recompute ratios from ledger sums and retain the cohort's allocation rule. They never average per-episode ratios.

## Qualifying reopens

- A reopen whose event time is on or before the current deadline qualifies as an in-window reopen.
- If it arrives after a source watermark already claimed coverage, it un-settles the episode and appends a restatement.
- A subsequent confirmed re-resolution starts a new reopen deadline under the same policy version.
- A reopen whose event time is after the deadline is a post-settlement recurrence. The prior episode remains settled and recurrence is reported separately.
- A linked new ticket may qualify. Unlinked new tickets cannot be inferred into the episode and remain a disclosed limitation.

## Cost components and bases

Components: model, metered tool, role-level labor, shared platform, vendor outcome fee, and unattributed.

Bases: list estimate, contract estimate, provider reported, invoice allocated, and assumed rate.

A displayed total may be single-basis or a labeled composite. Composite totals disclose the amount and share of every basis plus the weakest basis. Direct and allocated cost are separate. No implicit FX is permitted; preview currency is USD only.

Quantities and rates remain exact rationals through pricing. A rate is stored as integer micro-USD numerator per integer billing-unit denominator. Ledger posting rounds once to integer micro-USD using half-even rounding and records any residual; allocation uses deterministic largest-remainder rounding and conserves posted value exactly. Canonical integer and numerator strings match `^(0|-?[1-9][0-9]*)# Normative metric specification

Status: normative for the simulated preview.

## Vocabulary

- **Job:** a class of work, such as resolving a support request.
- **Episode:** one customer issue across linked tickets, agent runs, retries, and human handoffs.
- **Run:** one agent execution.
- **Trace:** the steps within a run.
- **Reported outcome:** an event supplied by a source with a displayed assurance tier. It is not independent proof that the real-world outcome is true.
- **Confirmed resolution:** an explicit resolved event from the configured outcome source.
- **Assumed resolution:** a closure inferred from another automation signal; it never enters the headline denominator.
- **Timeout-derived closure:** inactivity past a policy duration; it never settles an episode and never enters the denominator.
- **Settled episode:** a confirmed resolution whose reopen deadline has elapsed and whose outcome-source watermark covers that deadline.
- **Cost maturity:** whether every required cost source for the cohort is closed or explicitly gapped.

## Canonical cohort

A cohort is the set of in-scope episodes first opened within a UTC window under one policy version. An in-scope episode has at least one agent run. Human-only episodes are not included.

A source cost line belongs to exactly one episode, one cohort pool, or a visible unassigned pool. Allocation entries—not mutation—move a disclosed share from a pool into a cohort.

## Headline formula

```text
fully_loaded_cost_per_settled_resolution(cohort, policy, snapshot) =
  (
    all direct costs for cohort episodes in every state
    + allocated shared cost
    + allocated unattributed cost
  )
  / count(confirmed settled episodes in cohort)
```

If the denominator is zero, the metric is **undefined**, never zero or infinity. If any policy-required cost component has unknown usage, price, or rate, the headline is **gapped** and has no final total. Known spend may appear only as a labeled partial amount and bound.

Break out episodes as autonomous, human-assisted, and escalated-to-human. Assumed and timeout-derived closures are shown separately and do not enter the headline. A confirmed-only ratio is therefore the headline, not an optional secondary view.

## Allocation policies

Allocation is versioned and displayed with the metric.

Preview policy v1:

- the accounting period is a declared UTC window in the policy version;
- an episode belongs to that accounting period when it was first opened within the window;
- shared platform cost is allocated equally across those in-scope episodes;
- unattributed provider cost is allocated across cohorts in proportion to their known provider-reported model cost;
- if there is no eligible episode, or the proportional driver is zero or incomplete, the amount stays in the visible unassigned pool and the headline is gapped;
- largest-remainder ties break by ascending Unicode code-point order of the recipient's stable ID;
- allocations plus remaining pool residual equal the source pool exactly.

Filtered views recompute ratios from ledger sums and retain the cohort's allocation rule. They never average per-episode ratios.

## Qualifying reopens

- A reopen whose event time is on or before the current deadline qualifies as an in-window reopen.
- If it arrives after a source watermark already claimed coverage, it un-settles the episode and appends a restatement.
- A subsequent confirmed re-resolution starts a new reopen deadline under the same policy version.
- A reopen whose event time is after the deadline is a post-settlement recurrence. The prior episode remains settled and recurrence is reported separately.
- A linked new ticket may qualify. Unlinked new tickets cannot be inferred into the episode and remain a disclosed limitation.

## Cost components and bases

Components: model, metered tool, role-level labor, shared platform, vendor outcome fee, and unattributed.

Bases: list estimate, contract estimate, provider reported, invoice allocated, and assumed rate.

A displayed total may be single-basis or a labeled composite. Composite totals disclose the amount and share of every basis plus the weakest basis. Direct and allocated cost are separate. No implicit FX is permitted; preview currency is USD only.

Quantities and rates remain exact rationals through pricing. A rate is stored as integer micro-USD numerator per integer billing-unit denominator. Ledger posting rounds once to integer micro-USD using half-even rounding and records any residual; allocation uses deterministic largest-remainder rounding and conserves posted value exactly. ; denominator strings match `^[1-9][0-9]*# Normative metric specification

Status: normative for the simulated preview.

## Vocabulary

- **Job:** a class of work, such as resolving a support request.
- **Episode:** one customer issue across linked tickets, agent runs, retries, and human handoffs.
- **Run:** one agent execution.
- **Trace:** the steps within a run.
- **Reported outcome:** an event supplied by a source with a displayed assurance tier. It is not independent proof that the real-world outcome is true.
- **Confirmed resolution:** an explicit resolved event from the configured outcome source.
- **Assumed resolution:** a closure inferred from another automation signal; it never enters the headline denominator.
- **Timeout-derived closure:** inactivity past a policy duration; it never settles an episode and never enters the denominator.
- **Settled episode:** a confirmed resolution whose reopen deadline has elapsed and whose outcome-source watermark covers that deadline.
- **Cost maturity:** whether every required cost source for the cohort is closed or explicitly gapped.

## Canonical cohort

A cohort is the set of in-scope episodes first opened within a UTC window under one policy version. An in-scope episode has at least one agent run. Human-only episodes are not included.

A source cost line belongs to exactly one episode, one cohort pool, or a visible unassigned pool. Allocation entries—not mutation—move a disclosed share from a pool into a cohort.

## Headline formula

```text
fully_loaded_cost_per_settled_resolution(cohort, policy, snapshot) =
  (
    all direct costs for cohort episodes in every state
    + allocated shared cost
    + allocated unattributed cost
  )
  / count(confirmed settled episodes in cohort)
```

If the denominator is zero, the metric is **undefined**, never zero or infinity. If any policy-required cost component has unknown usage, price, or rate, the headline is **gapped** and has no final total. Known spend may appear only as a labeled partial amount and bound.

Break out episodes as autonomous, human-assisted, and escalated-to-human. Assumed and timeout-derived closures are shown separately and do not enter the headline. A confirmed-only ratio is therefore the headline, not an optional secondary view.

## Allocation policies

Allocation is versioned and displayed with the metric.

Preview policy v1:

- the accounting period is a declared UTC window in the policy version;
- an episode belongs to that accounting period when it was first opened within the window;
- shared platform cost is allocated equally across those in-scope episodes;
- unattributed provider cost is allocated across cohorts in proportion to their known provider-reported model cost;
- if there is no eligible episode, or the proportional driver is zero or incomplete, the amount stays in the visible unassigned pool and the headline is gapped;
- largest-remainder ties break by ascending Unicode code-point order of the recipient's stable ID;
- allocations plus remaining pool residual equal the source pool exactly.

Filtered views recompute ratios from ledger sums and retain the cohort's allocation rule. They never average per-episode ratios.

## Qualifying reopens

- A reopen whose event time is on or before the current deadline qualifies as an in-window reopen.
- If it arrives after a source watermark already claimed coverage, it un-settles the episode and appends a restatement.
- A subsequent confirmed re-resolution starts a new reopen deadline under the same policy version.
- A reopen whose event time is after the deadline is a post-settlement recurrence. The prior episode remains settled and recurrence is reported separately.
- A linked new ticket may qualify. Unlinked new tickets cannot be inferred into the episode and remain a disclosed limitation.

## Cost components and bases

Components: model, metered tool, role-level labor, shared platform, vendor outcome fee, and unattributed.

Bases: list estimate, contract estimate, provider reported, invoice allocated, and assumed rate.

A displayed total may be single-basis or a labeled composite. Composite totals disclose the amount and share of every basis plus the weakest basis. Direct and allocated cost are separate. No implicit FX is permitted; preview currency is USD only.

Quantities and rates remain exact rationals through pricing. A rate is stored as integer micro-USD numerator per integer billing-unit denominator. Ledger posting rounds once to integer micro-USD using half-even rounding and records any residual; allocation uses deterministic largest-remainder rounding and conserves posted value exactly. . Unposted rationals are reduced to lowest terms before encoding, with zero encoded only as `0/1`. A rate stores its declared billing unit in a separate field so fraction reduction cannot erase the unit. The displayed ratio retains its exact numerator and denominator and formats to two USD decimals using half-even rounding.

## Maturity, gaps, and assurance

Outcome maturity and cost maturity are independent. A total also carries:

- origin: simulated, test, or future live;
- assurance tier: simulated, manual, customer API, or system-of-record signed;
- gaps: missing usage, unknown price, orphan operation, no outcome, incomplete watermark, unreconciled period, unexplained invoice residual, or sub-micro rounding residual;
- as-of time, cohort window, policy version, ruleset version, and revision.

A missing amount is a gap, not zero. Scenario ranges are deterministic bounds, not statistical confidence intervals.

## Restatements and receipts

Facts and ledger entries are immutable. Corrections append reversals, allocations, variances, or restatements. A receipt is a processing attestation: named outputs were recomputed from named inputs under named versions. It does not attest input truth, completeness, outcome quality, or independent review. A correction issues a superseding receipt while the prior receipt remains valid for its own bytes.
