
import json
import subprocess
import sys

from app.models.schemas import Issue


def analyze_static(code: str) -> list[Issue]:

    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "ruff",
            "check",
            "--isolated",
            "--select",
            "E,F,B",
            "--output-format",
            "json",
            "--stdin-filename",
            "submitted.py",
            "-"
        ],
        input=code,
        capture_output=True,
        text=True,
        timeout=30
    )

    if result.returncode not in (0, 1):
        raise RuntimeError("Ruff analysis failed")

    findings = json.loads(result.stdout)
    issues = []

    for finding in findings:

        rule = finding.get("code") or "UNKNOWN"

        severity = "low"

        if rule == "F821" or rule == "invalid-syntax":
            severity = "high"
        elif rule.startswith(("F", "B")):
            severity = "medium"

        fix = finding.get("fix") or {}

        issues.append(
            Issue(
                line=finding["location"]["row"],
                severity=severity,
                category=f"Static Analysis ({rule})",
                description=finding["message"],
                suggestion=fix.get("message") or
                "Review and correct the reported issue."
            )
        )

    return issues
