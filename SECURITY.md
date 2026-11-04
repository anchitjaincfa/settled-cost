# Security policy

## Current security boundary

The public preview is designed to be a static, simulated artifact:

- no customer or production data;
- no authentication, API keys, forms, uploads, cookies, analytics, or runtime functions;
- no outbound calls from the application;
- no live integrations or alert delivery;
- no claims of compliance, independent verification, or audited savings.

The hosting provider may process ordinary request logs under its own policies. Product copy must not claim that the host receives no data.

## Reporting

Do not open a public issue for a suspected vulnerability. Until a dedicated security alias is configured, use the repository owner's private GitHub contact channel.

## Supply chain

The current GitHub plan does not provide enforceable private-repository rulesets, branch protection, or enabled native secret/code scanning. The project therefore uses procedural owner gates plus remote checks such as gitleaks, Semgrep, OSV, dependency review, pinned action SHAs, a read-only workflow token, and explicit capability-gap documentation. These checks reduce risk; they do not create separation of duties.

## Before live data

No live customer data may enter any deployment until the live-data gate in [ADR 0004](docs/adr/0004-live-data-gate.md) is satisfied, including tenant isolation, durable storage, scoped credentials, pre-durable allowlisting, deletion and restore drills, managed keys, incident response, agreements, and adversarial review.
