---
published: false
---
# BRUCLEAN — repository instructions

## Mandatory documentation policy

Effective 2026-12-10. Owner-approved v1.0 applies to every developer and AI agent working on this project. The central knowledge base is the [GitHub Wiki policy](https://github.com/autoalexai-sketch/bruclean-service/wiki/Documentation-&-Knowledge-Management-Policy).

- For significant work, document the purpose, checks, evidence, decisions, successful and negative results, failed approaches, reasons for rejection, errors, limitations and next action in the Wiki. Summarize and link primary sources.
- Keep the Wiki, [Roadmap #68](https://github.com/autoalexai-sketch/bruclean-service/issues/68), repository documentation, pull requests, issues, Decision Log, Project Changelog and Corporate AI-Workspace synchronized as applicable. Preserve each source's role and distinguish drafts, unverified observations, and accepted results.
- Mark a stage COMPLETED only after the work is done, checks pass, outcomes are recorded, Roadmap and Wiki are updated, and the next actions are stated. Record a documentation blocker and keep acceptance open when necessary.
- After every significant task, report: Wiki pages created, Wiki pages updated, Wiki URLs, Roadmap updated, documentation status, outstanding issues, and next action. Use “none” or the specific blocker where applicable.
- Keep passwords, access keys, internal account identifiers, customer personal data, private correspondence, confidential financial information and raw personal evidence out of all public documents. Use the protected corporate Windows archive. Do not copy raw archives into Git.
- Documentation maintenance does not authorize changes to production, infrastructure, external accounts, or activation of paused work. Stage 9 remains PAUSED unless the owner explicitly changes its status.

## Claude autonomy

Effective 2026-12-11, owner-approved. Claude works on the website with full autonomy: it may create branches and pull requests, change site code and content, run CI, merge to `main`, and verify the GitHub Pages deployment and production without separate approval, following the documentation policy above.

Claude still needs explicit owner approval for DNS and domains, Cloudflare Workers and their secrets, GA4 and Google Tag Manager, Google Business Profile and other external accounts, real test leads, and Stage 9. Before starting, check open pull requests and branches so parallel agents do not collide. Other agents keep their existing approval rules.

For the retrospective record and source index, use the [project history audit](https://github.com/autoalexai-sketch/bruclean-service/wiki/Historical-Documentation-Audit).
