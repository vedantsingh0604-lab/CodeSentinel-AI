
from typing import Literal
from pydantic import BaseModel, Field


class CodeReviewRequest(BaseModel):
    code: str = Field(min_length=1, max_length=12000)
    language: str = Field(default="python", max_length=50)


class Issue(BaseModel):
    line: int = Field(ge=1)
    severity: Literal["low", "medium", "high", "critical"]
    category: str
    description: str
    suggestion: str


class CodeReviewResponse(BaseModel):
    quality_score: int = Field(ge=0, le=100)
    summary: str
    issues: list[Issue]
    improved_code: str
