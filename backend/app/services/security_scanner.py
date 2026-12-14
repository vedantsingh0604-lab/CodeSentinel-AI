
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from app.models.schemas import Issue


def scan_security(code: str) -> list[Issue]:

    with tempfile.TemporaryDirectory() as directory:

        file_path = Path(directory) / "submitted.py"

        file_path.write_text(code, encoding="utf-8")

        result = subprocess.run(
            [
                sys.executable,
                "-m",
                "bandit",
                "-f",
                "json",
                "-q",
                str(file_path)
            ],
            capture_output=True,
            text=True,
            timeout=30
        )

        if result.returncode not in (0, 1):
            raise RuntimeError("Bandit scan failed")

        report = json.loads(result.stdout)

        if report.get("errors"):
            raise RuntimeError("Bandit could not scan the code")

        issues = []

        for finding in report.get("results", []):

            severity = finding["issue_severity"].lower()

            issues.append(
                Issue(
                    line=max(1, finding["line_number"]),
                    severity=severity,
                    category=(
                        f"Security ({finding['test_id']})"
                    ),
                    description=finding["issue_text"],
                    suggestion=(
                        "Review the security recommendation: "
                        + finding.get("more_info", "")
                    )
                )
            )

        return issues
