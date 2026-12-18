import unittest

from audit import audit


class AuditTests(unittest.TestCase):
    def record(self, **overrides):
        return {"id": "T-synthetic", "dimension": "release", "status": "published",
                "source": "queue", "version": "sha-a",
                "evidence": [{"kind": "deployment", "verification": "confirmed",
                              "version": "sha-a", "outcome": "success", "ref": "synthetic-run"},
                             {"kind": "merge", "verification": "confirmed",
                              "version": "sha-a", "ref": "synthetic-pr"}], **overrides}

    def snapshot(self, records=(), wiki_links=()):
        return {"records": records, "wiki_links": wiki_links}

    def link(self, **overrides):
        url = "https://github.com/example/project/wiki/AI%E2%80%90Exchange"
        return {"id": "relay", "http_status": 200, "expected_url": url, "resolved_url": url,
                "expected_title": "AI-Exchange", "observed_title": "AI-Exchange", **overrides}

    def test_published_with_matching_deployment(self):
        self.assertEqual(audit(self.snapshot([self.record()])), [])

    def test_deployment_cannot_prove_independent_acceptance(self):
        findings = audit(self.snapshot([self.record(status="verified")]))
        self.assertEqual(findings[0]["missing"], ["independent_acceptance"])

    def test_completed_requires_definition_of_done(self):
        findings = audit(self.snapshot([self.record(status="completed")]))
        self.assertEqual(findings[0]["missing"],
                         ["checks", "next_action", "roadmap_update", "wiki_update", "work"])

    def test_rejects_successful_deployment_of_wrong_revision(self):
        findings = audit(self.snapshot([self.record(version="sha-b")]))
        self.assertEqual({f["rule"] for f in findings}, {"F01", "F03"})

    def test_unavailable_evidence_cannot_be_confirmed(self):
        findings = audit(self.snapshot([self.record(evidence=[{
            "kind": "deployment", "verification": "unavailable", "ref": "internal"
        }])]))
        self.assertEqual(findings[0]["missing"], ["deployment", "merge"])

    def test_failed_deploy_does_not_close_publication(self):
        record = self.record()
        record["evidence"][0]["outcome"] = "failure"
        findings = audit(self.snapshot([record]))
        self.assertEqual(findings[0]["missing"], ["deployment"])

    def test_detects_status_drift(self):
        findings = audit(self.snapshot([self.record(), self.record(status="not_started",
                                                                   source="Roadmap")]))
        self.assertEqual(findings[0]["issue"], "current_status_conflict")

    def test_preserves_history_and_distinguishes_acceptance_from_release(self):
        records = [self.record(), self.record(status="not_started", historical=True),
                   self.record(status="acceptance_pending", dimension="acceptance")]
        self.assertEqual(audit(self.snapshot(records)), [])

    def test_blocker_requires_reason(self):
        findings = audit(self.snapshot([self.record(status="blocked")]))
        self.assertEqual(findings[0]["rule"], "F07")

    def test_correct_wiki_page(self):
        self.assertEqual(audit(self.snapshot(wiki_links=[self.link()])), [])

    def test_200_with_wrong_wiki_page(self):
        findings = audit(self.snapshot(wiki_links=[self.link(
            resolved_url="https://github.com/example/project/wiki/", observed_title="Home")]))
        self.assertEqual(findings[0]["issue"], "wiki_wrong_destination")

    def test_200_with_wrong_title(self):
        findings = audit(self.snapshot(wiki_links=[self.link(observed_title="Unexpected")]))
        self.assertEqual(findings[0]["rule"], "F06")

    def test_unchecked_wiki_page_is_reported(self):
        findings = audit(self.snapshot(wiki_links=[self.link(http_status=None)]))
        self.assertEqual(findings[0]["issue"], "wiki_link_unchecked")


if __name__ == "__main__":
    unittest.main()
