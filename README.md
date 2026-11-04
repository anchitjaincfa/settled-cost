# Settled Cost

Settled Cost is the private source repository for a public, simulated preview of task-level AI agent economics. The working product name is **AgentLedger**.

The preview answers one question for support and AI operations leads:

> What does a settled support resolution really cost, and how much can I trust that number?

## Current scope

The first release is a static, read-only, explicitly simulated preview. It will contain no customer data, accounts, forms, cookies, analytics, runtime functions, external integrations, or working controls. When implemented, simulated events will flow through deterministic domain rules used to calculate settlement, cost composition, reconciliation, restatements, and processing attestations.

This repository is private. Public output must never imply that a connector is live, an outcome is independently verified, or a simulated amount is a benchmark.

## Planned repository shape

- `apps/web` — Astro 7.4.5 static preview (added in the UI phase)
- `packages/canonical` — deterministic encoding, hashing, money, and time primitives
- `packages/domain` — pure settlement, ledger, reconciliation, and metric rules
- `packages/scenarios` — deterministic fictional inputs
- `packages/snapshot` — versioned, generated projections consumed by the UI
- `packages/ui` — provenance-aware presentation components
- `claims` — public claims and their evidence/status
- `docs` — normative plan, metrics, threat boundaries, ADRs, and review process

## Delivery constraint

Project source is created and changed through GitHub APIs and remote automation. No local clone or local project build is part of the workflow. Generated artifacts are produced remotely. Truth goldens are never regenerated from implementation code.

## Status

Phase 0 foundation. See [docs/plan.md](docs/plan.md), [docs/capabilities.md](docs/capabilities.md), and [docs/metric-spec.md](docs/metric-spec.md).
