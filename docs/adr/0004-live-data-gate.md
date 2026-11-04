# ADR 0004: live-data gate

Status: accepted; live implementation not started.

Live work requires three qualified design partners and a dated continue decision after qualitative research. Batch import comes before streaming OTLP because it tests correlation and reconciliation at lower risk.

Before any customer data:

- separate authenticated deployment and threat model;
- durable Postgres and migrations;
- tenant isolation in application and database with adversarial cross-tenant tests;
- scoped credentials and source assurance;
- pre-durable allowlists for every event type and every path, including logs, queues, quarantine, and error tracking;
- encrypted sensitive data, tenant-keyed references, retention, verified deletion, backup expiry, restore drill, and incident response;
- managed non-exportable signing keys before live signatures;
- agreements, subprocessor review, privacy/legal review, and data residency decision;
- rate, cardinality, size, replay-window, SSRF, CSV, XSS, and prompt-injection controls;
- measured join rate and invoice variance for the first partner.

No preview control may imply these capabilities exist.
