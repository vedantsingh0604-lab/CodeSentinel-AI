
import httpx
import subprocess

from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from app.models.schemas import (
    CodeReviewRequest,
    CodeReviewResponse
)

from app.services.review_engine import hybrid_review

router = APIRouter()


@router.post(
    "/review",
    response_model=CodeReviewResponse
)
async def review_code(request: CodeReviewRequest):

    try:
        return await hybrid_review(
            request.code,
            request.language
        )

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="AI model took too long to respond."
        )

    except httpx.HTTPError:
        raise HTTPException(
            status_code=503,
            detail="Unable to communicate with Ollama."
        )

    except (ValidationError, KeyError, ValueError):
        raise HTTPException(
            status_code=502,
            detail="Invalid analysis response."
        )

    except (
        RuntimeError,
        OSError,
        subprocess.TimeoutExpired
    ):
        raise HTTPException(
            status_code=500,
            detail="Static analysis or security scan failed."
        )
