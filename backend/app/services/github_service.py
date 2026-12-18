
import base64
import re
from pathlib import PurePosixPath

import httpx


GITHUB_API = "https://api.github.com"

MAX_FILES = 20
MAX_FILE_SIZE = 50_000

SUPPORTED_LANGUAGES = {
    ".py": "python",
    ".js": "javascript",
    ".jsx": "javascript",
    ".ts": "typescript",
    ".tsx": "typescript",
    ".java": "java",
    ".cpp": "cpp",
    ".c": "c",
    ".go": "go",
    ".rs": "rust",
}

IGNORED_DIRECTORIES = {
    "node_modules",
    "venv",
    ".venv",
    "__pycache__",
    ".git",
    "dist",
    "build",
    "vendor",
    "coverage",
    "secrets",
}

IGNORED_FILES = {
    "secrets.py",
    "credentials.py",
    "settings.py",
}


def parse_github_url(url: str) -> tuple[str, str]:
    url = url.strip().rstrip("/")

    match = re.fullmatch(
        r"https://github\.com/([A-Za-z0-9-]+)/([A-Za-z0-9_.-]+)",
        url,
    )

    if not match:
        raise ValueError(
            "Enter a valid GitHub repository URL."
        )

    owner, repo = match.groups()
    repo = repo.removesuffix(".git")

    if repo in {"", ".", ".."}:
        raise ValueError("Invalid repository name.")

    return owner, repo


def detect_language(path: str):
    extension = PurePosixPath(path).suffix.lower()
    return SUPPORTED_LANGUAGES.get(extension)


def should_ignore(path: str) -> bool:
    parts = PurePosixPath(path).parts

    return (
        any(
            part in IGNORED_DIRECTORIES
            or part.startswith(".")
            for part in parts
        )
        or PurePosixPath(path).name in IGNORED_FILES
    )


async def fetch_repository(
    repository_url: str,
    max_files: int = MAX_FILES,
):
    owner, repo = parse_github_url(repository_url)

    max_files = max(1, min(max_files, MAX_FILES))

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "CodeSentinel-AI",
    }

    async with httpx.AsyncClient(
        headers=headers,
        timeout=30.0,
        follow_redirects=False,
    ) as client:

        repo_response = await client.get(
            f"{GITHUB_API}/repos/{owner}/{repo}"
        )

        if repo_response.status_code == 404:
            raise ValueError(
                "Repository not found or not public."
            )

        repo_response.raise_for_status()

        repo_data = repo_response.json()

        default_branch = repo_data["default_branch"]

        branch_response = await client.get(
            f"{GITHUB_API}/repos/{owner}/{repo}/commits",
            params={"sha": default_branch, "per_page": 1},
        )

        branch_response.raise_for_status()

        commits = branch_response.json()

        if not commits:
            raise ValueError("Repository is empty.")

        commit_sha = commits[0]["sha"]

        tree_response = await client.get(
            f"{GITHUB_API}/repos/{owner}/{repo}/git/trees/{commit_sha}",
            params={"recursive": "1"},
        )

        tree_response.raise_for_status()

        tree_data = tree_response.json()

        files = []
        eligible_files = []

        for item in tree_data.get("tree", []):

            if item.get("type") != "blob":
                continue

            if item.get("mode") not in {"100644", "100755"}:
                continue

            path = item["path"]

            if should_ignore(path):
                continue

            language = detect_language(path)

            if not language:
                continue

            if item.get("size", MAX_FILE_SIZE + 1) > MAX_FILE_SIZE:
                continue

            eligible_files.append(item)

        for item in eligible_files[:max_files]:

            blob_response = await client.get(
                f"{GITHUB_API}/repos/{owner}/{repo}/git/blobs/{item['sha']}"
            )

            blob_response.raise_for_status()

            blob_data = blob_response.json()

            if blob_data.get("encoding") != "base64":
                continue

            raw = base64.b64decode(blob_data["content"])

            if len(raw) > MAX_FILE_SIZE:
                continue

            try:
                code = raw.decode("utf-8")
            except UnicodeDecodeError:
                continue

            if not code.strip() or "\x00" in code:
                continue

            files.append({
                "path": item["path"],
                "language": detect_language(item["path"]),
                "code": code,
                "size": len(raw),
            })

        return {
            "repository": repo_data["full_name"],
            "description": repo_data.get("description"),
            "url": repo_data["html_url"],
            "branch": default_branch,
            "commit_sha": commit_sha,
            "stars": repo_data["stargazers_count"],
            "forks": repo_data["forks_count"],
            "total_eligible_files": len(eligible_files),
            "files_fetched": len(files),
            "tree_truncated": tree_data.get("truncated", False),
            "files": files,
        }
