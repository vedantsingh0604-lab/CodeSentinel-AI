
import asyncio
import httpx

from collections import Counter

from app.services.github_service import fetch_repository
from app.services.review_engine import hybrid_review

from app.models.repository_schemas import (
    FileReviewResult,
    RepositoryReviewResponse
)


FILE_ANALYSIS_TIMEOUT = 420


def get_error_message(error: Exception) -> str:

    if isinstance(error, httpx.ReadTimeout):
        return (
            "AI response timed out. "
            "The analysis engine took too long to respond."
        )

    if isinstance(error, httpx.ConnectTimeout):
        return (
            "Connection timed out while connecting "
            "to the analysis engine."
        )

    if isinstance(error, httpx.ConnectError):
        return (
            "Unable to connect to the analysis engine. "
            "Ensure Ollama is running."
        )

    if isinstance(error, asyncio.TimeoutError):
        return (
            f"File analysis exceeded the "
            f"{FILE_ANALYSIS_TIMEOUT}-second time limit."
        )

    if isinstance(error, httpx.HTTPStatusError):
        return (
            f"Analysis engine returned HTTP "
            f"{error.response.status_code}."
        )

    return (
        f"{type(error).__name__}: "
        f"{str(error) or 'Unknown analysis error.'}"
    )


async def analyze_repository(
    repository_url: str,
    max_files: int = 5
) -> RepositoryReviewResponse:

    repository = await fetch_repository(
        repository_url,
        max_files
    )

    file_results = []

    severity_distribution = {
        "critical": 0,
        "high": 0,
        "medium": 0,
        "low": 0
    }

    languages = Counter()

    total_issues = 0
    total_security_risks = 0
    total_high_risk_issues = 0

    quality_scores = []

    print(
        f"[Repository] Fetched "
        f"{repository['files_fetched']} files",
        flush=True
    )

    for index, file in enumerate(
        repository["files"], start=1
    ):

        path = file["path"]
        language = file["language"]
        size = file["size"]

        languages[language] += 1

        start_time = asyncio.get_running_loop().time()

        try:

            print(
                f"[Repository] Analyzing "
                f"{index}/{repository['files_fetched']}: "
                f"{path}",
                flush=True
            )

            result = await asyncio.wait_for(
                hybrid_review(
                    file["code"],
                    language
                ),
                timeout=FILE_ANALYSIS_TIMEOUT
            )

            issues = [
                issue.model_dump()
                for issue in result.issues
            ]

            security_risks = sum(
                1 for issue in issues
                if "security" in issue["category"].lower()
            )

            high_risk_issues = sum(
                1 for issue in issues
                if issue["severity"].lower() in (
                    "critical",
                    "high"
                )
            )

            file_result = FileReviewResult(
                path=path,
                language=language,
                size=size,
                quality_score=result.quality_score,
                total_issues=len(issues),
                security_risks=security_risks,
                high_risk_issues=high_risk_issues,
                issues=issues,
                summary=result.summary,
                improved_code=result.improved_code,
                status="completed"
            )

            for issue in issues:

                severity = issue["severity"].lower()

                if severity in severity_distribution:
                    severity_distribution[severity] += 1

            total_issues += len(issues)
            total_security_risks += security_risks
            total_high_risk_issues += high_risk_issues

            quality_scores.append(
                result.quality_score
            )

            file_results.append(file_result)

            elapsed_time = (
                asyncio.get_running_loop().time()
                - start_time
            )

            print(
                f"[Repository] Completed: {path} "
                f"in {elapsed_time:.2f}s",
                flush=True
            )

        except Exception as error:

            error_message = get_error_message(error)

            elapsed_time = (
                asyncio.get_running_loop().time()
                - start_time
            )

            print(
                f"[Repository] Failed: {path} "
                f"after {elapsed_time:.2f}s - "
                f"{type(error).__name__}: "
                f"{error_message}",
                flush=True
            )

            file_results.append(
                FileReviewResult(
                    path=path,
                    language=language,
                    size=size,
                    status="failed",
                    error=error_message
                )
            )

    files_analyzed = sum(
        1 for file in file_results
        if file.status == "completed"
    )

    files_failed = sum(
        1 for file in file_results
        if file.status == "failed"
    )

    overall_score = (
        round(
            sum(quality_scores) / len(quality_scores),
            2
        )
        if quality_scores
        else None
    )

    print(
        f"[Repository] Finished: "
        f"{files_analyzed} completed, "
        f"{files_failed} failed",
        flush=True
    )

    return RepositoryReviewResponse(
        repository=repository["repository"],
        description=repository.get("description"),
        url=repository["url"],
        branch=repository["branch"],
        commit_sha=repository["commit_sha"],
        stars=repository["stars"],
        forks=repository["forks"],
        total_eligible_files=repository[
            "total_eligible_files"
        ],
        files_fetched=repository["files_fetched"],
        files_analyzed=files_analyzed,
        files_failed=files_failed,
        tree_truncated=repository.get(
            "tree_truncated",
            False
        ),
        quality_score=overall_score,
        total_issues=total_issues,
        security_risks=total_security_risks,
        high_risk_issues=total_high_risk_issues,
        languages=dict(languages),
        severity_distribution=severity_distribution,
        files=file_results
    )
