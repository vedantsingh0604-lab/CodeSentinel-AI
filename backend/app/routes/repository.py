
import httpx

from fastapi import APIRouter, HTTPException

from app.models.repository_schemas import (
    RepositoryReviewRequest,
    RepositoryReviewResponse
)

from app.services.repository_analyzer import (
    analyze_repository
)

router = APIRouter()


@router.post(
    "/repository/review",
    response_model=RepositoryReviewResponse
)
async def review_repository(
    request: RepositoryReviewRequest
):

    try:

        return await analyze_repository(
            request.repository_url,
            request.max_files
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except httpx.TimeoutException:

        raise HTTPException(
            status_code=504,
            detail="Repository request timed out."
        )

    except httpx.HTTPStatusError as error:

        status = error.response.status_code

        if status == 404:
            raise HTTPException(
                status_code=404,
                detail="GitHub repository not found."
            )

        if status in (403, 429):
            raise HTTPException(
                status_code=429,
                detail="GitHub access denied or rate limit reached."
            )

        raise HTTPException(
            status_code=502,
            detail="GitHub API request failed."
        )

    except httpx.HTTPError:

        raise HTTPException(
            status_code=503,
            detail="Unable to communicate with GitHub."
        )

    except Exception:

        raise HTTPException(
            status_code=500,
            detail="Repository analysis failed."
        )
