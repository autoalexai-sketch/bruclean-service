---
published: false
---
# AIDT release integrity checkpoint — 21 December 2026

## Evidence and limits

| PR | Author evidence | Merge timestamp (Europe/Warsaw) | Merge SHA | Pages |
| --- | --- | --- | --- | --- |
| [#105](https://github.com/autoalexai-sketch/bruclean-service/pull/105), T-028 | AutoAlex AI commit metadata; individual participant unestablished | 20 Dec, 23:10:53 | `5ad2cdefc52fa3bc0a712c5ce6ebbdde89a644b7` | [success](https://github.com/autoalexai-sketch/bruclean-service/actions/runs/50686773092) |
| [#104](https://github.com/autoalexai-sketch/bruclean-service/pull/104), common service catalog | Claude-signed commit metadata and PR report | 20 Dec, 23:15:52 | `1410dfafb35b8fc4dee260d2054f49d4176da34d` | [success](https://github.com/autoalexai-sketch/bruclean-service/actions/runs/50687318118) |

Both merges were attributed by GitHub to the shared login `autoalexai-sketch`. This does not identify a person or agent. Technical approval comments exist for both; specific release authority and merger identity were not established in the available evidence. No allegation of account compromise or deliberate policy violation follows from this alone. #105 changes 16 articles; #104 changes development catalog/checkers and agent draft, not the live Worker.

## Owner decision

21 Dec: preserve Claude's existing owner-approved website merge autonomy; other AIDT participants may merge only with explicit owner permission scoped to their PR/release. Required independent QA remains mandatory where specified. All participants must record their own identity, exact reviewed SHA, authority, merge SHA, CI/Pages and acceptance. Rules are consolidated in [AGENTS.md](../AGENTS.md). At audit time GitHub returned `protected: false` for main and an empty repository ruleset list. This procedural change does not install branch protection or distinguish users of a shared credential. Administrative configuration and individual identities remain separate follow-up.

## Technical follow-up

- [#103](https://github.com/autoalexai-sketch/bruclean-service/pull/103): catalog-generated WebMCP route map; author tests 30/30 and stale-catalog mutations rejected; independent acceptance pending on the updated HEAD. [#106](https://github.com/autoalexai-sketch/bruclean-service/pull/106): media gallery draft awaiting independent QA and release reconciliation. Neither is claimed deployed by this record.
- Atlas: synchronize Wiki AI-Exchange, AI-Task-Queue, Decision Timeline and Roadmap [#68](https://github.com/autoalexai-sketch/bruclean-service/issues/68). Preserve existing history. No GSC, DNS, Workers, GA4 or Stage 9 changes.
