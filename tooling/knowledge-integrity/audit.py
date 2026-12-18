"""Audit a sanitized, normalized snapshot. Reads stdin and writes JSON to stdout."""
import json
import sys
from collections import defaultdict
from urllib.parse import unquote, urlsplit

GATES = {
    "published": {"merge", "deployment"},
    "verified": {"independent_acceptance"},
    "accepted_with_limitations": {"independent_acceptance"},
    "completed": {"work", "checks", "wiki_update", "roadmap_update", "next_action"},
}
STATES = set(GATES) | {"merged", "collected",
    "acceptance_pending", "blocked", "paused", "not_started", "ready", "in_progress"}

VERSIONED_EVIDENCE = {"merge", "deployment", "independent_acceptance"}
FAILED_TOOL_OUTCOMES = {"failure", "timeout", "unavailable"}


def wiki_target(url):
    parsed = urlsplit(url)
    return parsed.scheme, parsed.netloc.lower(), unquote(parsed.path).rstrip("/")


def audit(snapshot):
    findings = []
    statuses = defaultdict(set)
    versions = defaultdict(set)

    for record in snapshot["records"]:
        if record.get("historical", False):
            continue
        key = (record["id"], record["dimension"])
        status = record["status"]
        if status not in STATES:
            raise ValueError(f"{key}: unknown normalized status {status!r}")
        statuses[key].add(status)
        version = record.get("version")
        if version:
            versions[key].add(version)
        required = GATES.get(status, set())
        if record.get("tool_outcome") in FAILED_TOOL_OUTCOMES and status != "blocked":
            findings.append({"rule": "F07", "id": key[0], "source": record["source"],
                             "issue": "tool_failure_without_blocked_status"})
        if status == "blocked" and not record.get("reason", "").strip():
            findings.append({"rule": "F07", "id": key[0], "source": record["source"],
                             "issue": "blocked_without_reason"})
        confirmed = set()
        for proof in record.get("evidence", []):
            if proof.get("verification") != "confirmed" or not proof.get("ref"):
                continue
            if proof["kind"] in VERSIONED_EVIDENCE:
                if not version or proof.get("version") != version:
                    findings.append({"rule": "F03", "id": key[0], "source": record["source"],
                                     "issue": "evidence_version_mismatch", "kind": proof["kind"]})
                    continue
            if proof["kind"] == "deployment" and proof.get("outcome") != "success":
                continue
            confirmed.add(proof["kind"])
        missing = sorted(required - confirmed)
        if missing:
            findings.append({"rule": "F01", "id": key[0], "source": record["source"],
                             "issue": "missing_confirmed_evidence", "missing": missing})

    for (record_id, dimension), values in sorted(statuses.items()):
        if len(values) > 1:
            findings.append({"rule": "F03", "id": record_id, "dimension": dimension,
                             "issue": "current_status_conflict", "statuses": sorted(values)})

    for (record_id, dimension), values in sorted(versions.items()):
        if len(values) > 1:
            findings.append({"rule": "F03", "id": record_id, "dimension": dimension,
                             "issue": "current_version_conflict", "versions": sorted(values)})

    for link in snapshot["wiki_links"]:
        if link.get("http_status") is None:
            issue = "wiki_link_unchecked"
        elif (link["http_status"] != 200
              or wiki_target(link["resolved_url"]) != wiki_target(link["expected_url"])
              or link.get("observed_title") != link["expected_title"]):
            issue = "wiki_wrong_destination"
        else:
            continue
        findings.append({"rule": "F06", "id": link["id"], "issue": issue})
    return findings


def main():
    try:
        snapshot = json.load(sys.stdin)
        if snapshot.get("schema_version") != 1:
            raise ValueError("schema_version must equal 1")
        findings = audit(snapshot)
    except (ValueError, KeyError, TypeError, AttributeError) as error:
        print(f"Invalid audit input: {error}", file=sys.stderr)
        return 2
    print(json.dumps({"findings": findings}, ensure_ascii=False, indent=2))
    return int(bool(findings))


if __name__ == "__main__":
    sys.exit(main())
