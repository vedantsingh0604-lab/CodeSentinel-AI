
import asyncio

from app.services.ai_service import analyze_code
from app.services.static_analyzer import analyze_static
from app.services.security_scanner import scan_security

from app.models.schemas import CodeReviewResponse


def remove_duplicates(issues):

    unique_issues = []
    seen = set()

    for issue in issues:

        key = (
            issue.line,
            issue.description.strip().lower()
        )

        if key not in seen:
            seen.add(key)
            unique_issues.append(issue)

    return unique_issues


def calculate_quality_score(issues):

    penalties = {
        "critical": 25,
        "high": 15,
        "medium": 8,
        "low": 3
    }

    score = 100

    for issue in issues:
        score -= penalties.get(issue.severity, 0)

    return max(0, score)


async def hybrid_review(
    code: str,
    language: str
) -> CodeReviewResponse:

    if language.strip().lower() != "python":
        return await analyze_code(code, language)

    ai_result, static_issues, security_issues = (
        await asyncio.gather(
            analyze_code(code, language),
            asyncio.to_thread(analyze_static, code),
            asyncio.to_thread(scan_security, code)
        )
    )

    line_count = max(1, len(code.splitlines()))

    ai_issues = [
        issue for issue in ai_result.issues
        if issue.line <= line_count
    ]

    all_issues = (
        static_issues
        + security_issues
        + ai_issues
    )

    all_issues = remove_duplicates(all_issues)

    severity_order = {
        "critical": 0,
        "high": 1,
        "medium": 2,
        "low": 3
    }

    all_issues.sort(
        key=lambda issue: (
            severity_order[issue.severity],
            issue.line
        )
    )

    quality_score = calculate_quality_score(all_issues)

    summary = (
        f"Hybrid analysis detected {len(all_issues)} "
        f"potential issues. "
        f"Ruff reported {len(static_issues)} findings. "
        f"Bandit reported {len(security_issues)} findings. "
        f"AI reported {len(ai_issues)} findings "
        f"with valid line ranges."
    )

    return CodeReviewResponse(
        quality_score=quality_score,
        summary=summary,
        issues=all_issues,
        improved_code=ai_result.improved_code
    )
