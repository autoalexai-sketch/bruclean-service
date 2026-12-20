---
published: false
---
# Stage 7 — experimental WebMCP read-only pilot

Date: 2026-12-20 (Europe/Warsaw). Owner requested immediate work on external AI agents interacting with the website. Scope: a draft, independently reviewable browser-native pilot on the homepage only. This is not a public MCP server, an indexing mechanism, or proof of support by ChatGPT or other specific agents.

## Tools and contract

- `bruclean_list_services`: public service names and IDs from the existing 19-option form, information and quote links.
- `bruclean_get_service`: retrieves a known service and a deep link to its preselected quote form. Does not navigate or submit.
- `bruclean_get_service_area`: public business coverage and individual-assessment caveat.
- `bruclean_get_contact`: published telephone, email, phone contact hours and quote link.

Sources: existing homepage JSON-LD and static option labels; checked-in route mapping to current service pages, business page or homepage where no dedicated page exists. No private form values, chat, cookies, storage, price computation, availability, network requests, external writes, submissions or bookings. No new dependency. Fail closed if the catalog or public metadata is missing or inconsistent. Registration failures are isolated. Existing site is the fallback on non-supporting browsers.

## Verification and release

- `node --test tooling/check-webmcp.mjs`: mocked current/legacy browser API, real HTML/catalog, matching company entity, correct links, rejected inputs, missing API and stale catalog. CI must run this test in addition to existing checks.
- Native local smoke: `WEBMCP_CHROMIUM=<path to Chromium> node tooling/check-webmcp-native.mjs` (PowerShell: set the environment variable separately). Chrome 159.0.8154.59, isolated Playwright context, all network routes intercepted to serve checked-out files or abort: flag off — API absent, existing form present, no page errors; flag on — all four native tools discovered and invoked via getTools/executeTool, 19 options, bird-protection form preselection, zero requests during tool calls, no page errors. No real test lead. Independent review and post-merge acceptance are still required.
- Local Windows full npm check stops at pre-existing slash-path and CRLF mismatches in check-site; the unmodified HEAD worktree reproduced the same nine errors. No existing checks changed or weakened. Linux CI is required; local native smoke is not a substitute.
- Preview only: no production changes or promises until existing review/release gates. Next step after read-only acceptance: evaluate an explicitly user-confirmed enquiry handoff; separately assess a server-side MCP endpoint if remote/headless agents need it. Neither is included here.
- Official current API and compatibility notes: https://developer.chrome.com/docs/modern-web-guidance/guides/webmcp/webmcp ; https://developer.chrome.com/docs/modern-web-guidance/guides/webmcp/agentic-javascript-tools ; https://developer.chrome.com/docs/ai/webmcp/updates .
