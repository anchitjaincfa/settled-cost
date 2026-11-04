# Claude review protocol

Claude is a required reviewer at every implementation step, but is not represented as a human, independent auditor, or platform-enforced approver.

## Sequence

1. Generate or edit all artifacts for the step.
2. Run available remote checks.
3. Freeze the branch head.
4. Give Claude fresh context: objective, normative specs, exact head/tree, changed files, test evidence, known gaps, and threat boundary.
5. Classify findings:
   - P0: security/data-loss/false-claim release blocker
   - P1: correctness, conservation, isolation, accessibility, or deterministic-build blocker
   - P2: material maintainability or UX issue requiring a disposition
   - P3: optional improvement
6. Fix all P0/P1 findings and rerun checks. Each fix changes the SHA and therefore requires a new final review.
7. Record the final review as a PR comment or commit status tied to the reviewed head SHA. Never commit the review into the reviewed tree.
8. Before merge, compare the reviewed tree SHA with the merge tree. A squash/merge SHA may differ; the tree must not.
9. Owner promotion is separate and must not be inferred from agent activity.

## Minimum pass

- zero open P0/P1 findings;
- every P2 fixed, accepted with rationale, or moved to a dated issue;
- no later commit after the final review;
- claims registry evidence references checks that passed on the same tree.

## Adversarial prompts

Reviews explicitly ask:

- Can simulated data be mistaken for live data on any surface?
- Can missing data render as zero or a final number?
- Can a ratio be flattered by cohort/denominator choice?
- Can a late event rewrite history without a restatement?
- Can money fail to conserve under allocation, credits, or reversals?
- Can attacker-controlled text become HTML, CSV formula, alert markup, or model input?
- Does a workflow or UI claim enforcement that the current plan does not provide?
