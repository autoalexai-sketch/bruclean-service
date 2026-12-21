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

## Follow-up — independent Scout QA (2026-12-20)

Scout's initial local QA passed on `32ae16d`; a subsequent targeted malformed-metadata probe returned CHANGES. Confirmed: registration accepted empty public contact details, incomplete opening hours and unnamed coverage entries. Added 24 negative regression cases: before the fix 21 failed (8/29 total pass); after the fix 29/29 pass. The guard now requires nonblank business name/description, structurally valid international phone/email, named nonempty area list, valid distinct weekdays and a valid same-day telephone-hours interval. An unsupported or missing schedule intentionally disables all four tools rather than returning misleading information. Contact and area source links point to the homepage JSON-LD actually used. This is format validation, not verification of real-world telephone/email delivery.

Native Chrome 159.0.8154.59 isolated smoke repeated: normal browser retains form; enabled browser lists four tools/19 options, bird-protection form preselection, zero tool calls to the network, zero page errors. No production changes, real leads or Worker changes. Existing catalog remains unchanged pending the separate #104 review; no duplicate implementation. Scout must independently retest the new HEAD before release acceptance.

## 2026-12-21 — common catalog integration after PR #104

- Canonical service data: `content/services.json` (excluded from Pages). `npm run build:webmcp-catalog` generates the checked-in route block in `js/webmcp.js`; `npm run check:webmcp-catalog` is part of `npm run check` and fails on stale generated routes. No runtime fetch, public catalog exposure, network request, or form mutation. #104's existing checker also validates the form and canonical names, values and routes; the WebMCP test now checks all tool outputs against the same source.
- Services without dedicated pages now point to the existing Oferta section (/#oferta), not an invented service page. The quote URL remains the existing preselected form. Native test uses the catalog instead of a hard-coded count. Negative checks include a new service, changed route, duplicate/invalid id, unsafe URL and missing generated block. Existing privacy/fail-closed behavior stays intact.
- Reconciled with current main (includes #105, #104 and the video metadata repair). This is a new review candidate, not an accepted production release. Prior QA does not automatically transfer. Scout and Claude: independently review the exact new HEAD; then record release authority and run Pages verification. No GA4, Worker, DNS, external accounts or real leads changed.

Local Linux author checks against the actual candidate HTML, catalog, entity and linked pages: generated map check PASS; Node tests 30/30 PASS; CLI mutations (add a service, change a route without regeneration) both rejected with exit 1, restored catalog PASS. Full site CI and independent native-browser acceptance remain required.
