# Security policy

## Current security boundary

Phase 0 contains specifications and workflow scaffolding, not a launched application. The planned public preview is designed to be a static, simulated artifact:

- no customer or production data;
- no authentication, API keys, forms, uploads, cookies, analytics, or runtime functions;
- no outbound application calls or live alert delivery;
- no live integrations or claims of compliance, independent verification, or audited savings.

The hosting provider may process ordinary request logs under its own policies. Future privacy copy must not claim that the host receives no data.

## Reporting

Do not open a public issue for a suspected vulnerability. A dedicated security contact must be configured before public launch. Until then, report privately to the repository owner through an already-established trusted channel.

## Active repository controls

- third-party Actions are pinned to reviewed full commit SHAs;
- the default workflow token is read-only;
- workflows reject unpinned actions and obvious secret-shaped files;
- the capability matrix distinguishes enforced controls from procedural gates.

## Planned controls

gitleaks, Semgrep, OSV scanning, dependency policy, SBOM generation, built-output allowlisting, CSP validation, and adversarial application tests are planned as source and a lockfile land. They are not active capabilities yet. Native dependency review, secret scanning, and code scanning are not claimed.

## Before live data

No live customer data may enter any deployment until the live-data gate in [ADR 0004](docs/adr/0004-live-data-gate.md) is satisfied, including tenant isolation, durable storage, scoped credentials, pre-durable allowlisting, deletion and restore drills, managed keys, incident response, agreements, and adversarial review.
