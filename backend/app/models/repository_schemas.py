
from pydantic import BaseModel, Field
from typing import Any


class RepositoryReviewRequest(BaseModel):
    repository_url: str = Field(
        min_length=1,
        max_length=300,
    )

    max_files: int = Field(
        default=5,
        ge=1,
        le=20,
    )


class FileReviewResult(BaseModel):
    path: str
    language: str
    size: int

    quality_score: float | None = None

    total_issues: int = 0
    security_risks: int = 0
    high_risk_issues: int = 0

    issues: list[dict[str, Any]] = Field(
        default_factory=list
    )

    summary: str = ""
    improved_code: str = ""

    status: str = "completed"
    error: str | None = None


class RepositoryReviewResponse(BaseModel):
    repository: str
    description: str | None = None
    url: str
    branch: str
    commit_sha: str

    stars: int
    forks: int

    total_eligible_files: int
    files_fetched: int
    files_analyzed: int
    files_failed: int

    tree_truncated: bool = False

    quality_score: float | None = None

    total_issues: int
    security_risks: int
    high_risk_issues: int

    languages: dict[str, int]

    severity_distribution: dict[str, int]

    files: list[FileReviewResult]
