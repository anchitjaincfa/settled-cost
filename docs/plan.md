# Product and delivery plan

## Product boundary

The planned live product is intended to become an inspectable record for:

`support episode → reported outcome → fully loaded cost → inspectable provenance`

It is not an agent runtime, model gateway, prompt manager, general tracing platform, helpdesk replacement, eval suite, accounting ledger, employee-monitoring tool, or source of industry benchmarks.

The initial audience is a support or AI operations lead asking: **What does a settled resolution really cost, and how much can I trust that number?**

## Now: simulated preview

The first deployment is a separate static site with fictional, deterministic data. It demonstrates:

- an overview with fully loaded cost per settled resolution;
- episodes, runs, retries, tool/model paths, handoffs, and gaps;
- direct and allocated cost composition by basis;
- settlement, reopen windows, post-settlement recurrence, and restatements;
- list-price estimates, simulated invoice allocation, variance, and residuals;
- scripted budget incidents without external effects;
- recomputation receipts and an offline verifier;
- method, limitations, security, architecture, and direction pages.

No working settings or integration controls ship. Architecture pages may describe future components but must label them unimplemented.

## Phases and exit criteria

### Phase 0 — foundation

Create the private repository, remote-only workflow, capability matrix, normative specs, claims registry, ADRs, pinned CI skeleton, and a one-value walking skeleton.

Exit: a remote build is reproducible, each available gate is demonstrated, gaps are documented, and Claude records a SHA-bound review with no open P0/P1 findings.

### Phase 1 — truth core

Implement canonical encoding, settlement state machine, append-only ledger, allocation, reconciliation, restatements, deterministic scenarios, hand-worked goldens, independent oracle, and receipt bundles.

Exit: deterministic cross-runtime bytes, exact conservation, semantic mutation coverage, no silent zero, and blind derivations match the normative spec.

### Phase 2 — static product

Build the accessible Astro 7.4.5 UI, overview, episode explorer, compact trace, ledger, reconciliation, restatement bridge, budget replay, verifier, docs, and limitations.

Exit: every displayed amount comes from a generated projection; every state is reachable; origin and gaps survive mobile, print, CSV, and shared surfaces.

### Phase 3 — remote validation and launch

Run full CI, accessibility, visual, performance, security, claims, and red-team checks against the exact staged artifact. Claude reviews the exact SHA. The owner explicitly promotes and completes rollback validation.

Exit: all available checks pass on one immutable artifact, enforcement gaps are visible, and the owner promotion is recorded accurately.

### Phase 4 — learning

Conduct 12–20 structured conversations and a data-readiness audit. Compliments are not validation.

Exit: a dated decision to continue, change direction, or stop. Live work requires three qualified design partners.

### Phase 5 — live-data gate

Only after three qualified partners: build the separate authenticated system with batch import first, then OTLP and SDKs.

Required before any customer data: durable Postgres, RLS and cross-tenant tests, auth/RBAC, scoped keys, pre-durable allowlisting, retention and verified deletion, backups/restores, managed signing keys, incident response, DPA/subprocessor review, adversarial review, and an isolated deployment.

## Exhaustive roadmap

After a successful live slice:

1. Real outcome, provider-usage, and invoice batch imports
2. OTLP ingestion and TypeScript SDK; Python SDK later
3. Durable workers, quarantine, replay, and ingestion health
4. Slack and signed webhooks, then email; SSRF and leak controls first
5. Zendesk/Intercom native sidebar, explicit correlation IDs, and source watermarks
6. Budgets, forecasts, threshold incidents, and later a synchronous preflight policy API
7. CSV/object-storage/warehouse/Grafana exports and saved views
8. RBAC, audit log, SSO, enterprise isolation, BYOK, residency
9. Billing, chargeback/showback, vendor outcome fees, and allocation policy versions
10. Anomaly detection and explainable recommendations only after real calibration

## Non-negotiable product rules

- Estimated, assumed, invoice-allocated, and shared amounts are never presented as one unlabeled truth.
- Settlement and cost maturity are separate axes.
- Scenario ranges are bounds, not confidence intervals.
- The public preview cannot accept data accidentally.
- A failing or open episode's cost stays in the cohort numerator.
- Old receipts remain valid records of what was stated then; corrections supersede rather than rewrite.
