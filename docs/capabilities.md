# Capability matrix

Probe date: 2026-11-03 (America/Los_Angeles)

## GitHub

| Capability | Observed status | Consequence |
| --- | --- | --- |
| Authenticated owner | `anchitjaincfa` via GitHub CLI OAuth | Private repository/API work is available |
| Token scopes | `repo`, `workflow`, `read:org`, `gist` | Repository and workflow creation available; no GitHub App identity |
| Private repositories | Available and proven | Repository remains private |
| Actions on private repositories | Enabled; successful prior probe | Remote build/test path is available |
| Default workflow permissions | Read | Preserve least privilege; grant per-job write only when required |
| Private rulesets | Unavailable; API says upgrade to Pro | Required checks are procedural, not enforced |
| Private branch protection | Unavailable; API says upgrade to Pro | Owner gate and tree equality must be documented |
| Native secret scanning | Disabled on private probe repository | Use gitleaks; do not claim native protection |
| Native code scanning | Not enabled on private probe repository | Use Semgrep/OSV; CodeQL only if capability becomes available |
| Dependabot alerts | Disabled on private probe repository | Use OSV and scheduled update checks |
| Native dependency review | Not probed and not assumed; commonly plan-limited on private repositories | Do not claim it; use explicit lockfile/OSV policy when implemented |
| CODEOWNERS enforcement | File can document ownership but cannot block on current plan | Procedural owner signal only |
| Environments/approvals | Not probed on this repository | Treat `environment: preview` as a label, not an approval gate |
| GitHub App reviewer identity | Not available to current OAuth token | Claude review is evidence, not independent approval |

## Probe scope

GitHub observations came from the authenticated account and a prior private probe repository. Repository-specific controls must be re-probed on `settled-cost` before launch.

## Vercel

Pending the deployment agent's dated probe. No Vercel plan, commercial-use eligibility, staged promotion, protection, or rollback capability is assumed until recorded.

## Enforcement language

A check is **enforced** only when the platform blocks a prohibited action. A **procedural gate** is documented evidence plus owner behavior and can be bypassed by the owner. Repository copy and security pages must preserve this distinction.

## Re-probe triggers

Re-probe after any GitHub/Vercel plan change, token/identity change, repository visibility change, or before the first public launch.
