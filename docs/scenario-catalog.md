# Scenario catalog

All preview scenarios are fictional, deterministic, and visibly simulated. At least one scenario must make the product look unfavorable.

| ID | Scenario | Required result | Public |
| --- | --- | --- | --- |
| S01 | Clean autonomous resolution | Exact hand-worked baseline | Yes |
| S02 | Duplicate delivery | One ledger effect; duplicate receipt recorded | Test |
| S03 | Reordered and split batches | Identical projection digest | Test |
| S04 | In-window reopen after settlement | Episode un-settled; restatement appended | Yes |
| S05 | Failed, abandoned, and escalated runs | Their cost stays in the numerator | Yes |
| S06 | Zero settled episodes | Headline undefined with visible spend | Yes |
| S07 | Unknown model price or usage | Gap shown; no zero substitute | Yes |
| S08 | Simulated invoice variance | Allocation plus residual equals invoice | Yes |
| S09 | Credit and closed-period adjustment | Reversal/adjustment, no mutation | Yes |
| S10 | Mixed cost bases | Labeled composite and basis shares | Yes |
| S11 | Multiple currencies | No total and no implicit FX | Test |
| S12 | Clock skew and ambiguous ordering | Quality flag; deterministic tie-break | Test |
| S13 | Ambiguous ticket link | Unattributed spend; no heuristic claim | Yes |
| S14 | Pricing/rules version change | Superseding receipt; old receipt still checks | Yes |
| S15 | Origin or tenant contamination | Batch rejected | Test |
| S16 | Identity severance | Link destroyed; allowed aggregate preserved | Test/model |
| S17 | Extreme decimals and 100k events | No precision loss | Test |
| S18 | Partial helpdesk coverage | Components shown; completeness unclaimed | Yes |
| S19 | Hostile/non-allowlisted content | Dropped/quarantined and rendered inert | Test |
| S20 | Crash around ledger/checkpoint | Old or new state only; retry converges | Test/model |
| S21 | Post-window recurrence | Prior episode stays settled; recurrence reported | Yes |
| S22 | Watermark outage | No timeout-based settlement; budget state unknown | Yes |
| S23 | High-cost unfavorable cohort | Fully loaded cost is materially higher than the clean baseline; no savings claim | Yes |
| S24 | Missing labor rate | Direct cost visible; fully loaded total gapped | Yes |

## Golden ownership

Truth goldens for S01, S05, and S08 are written independently from the implementation. Regeneration workflows may update lockfiles and visual baselines only. Any golden change needs a written rationale and blind re-derivation.
