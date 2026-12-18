import logging
from pathlib import PurePosixPath
from urllib.parse import quote

import httpx

from rag_api.settings import settings
from rag_api.types import RagDocument


logger = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx", ".html", ".css", ".scss",
    ".json", ".yaml", ".yml", ".toml", ".md", ".sql", ".java", ".c",
    ".cpp", ".h", ".hpp", ".cs", ".go", ".rs", ".php", ".rb", ".sh",
    ".xml",
}
EXCLUDED_DIRECTORIES = {
    ".git", "node_modules", ".venv", "venv", "__pycache__", "dist",
    "build", ".next", "coverage", "vendor",
}
EXCLUDED_FILES = {
    ".env", ".env.local", ".env.production", "package-lock.json",
    "yarn.lock", "pnpm-lock.yaml", "poetry.lock", "uv.lock",
}
EXCLUDED_EXTENSIONS = {
    ".pem", ".key", ".p12", ".pfx", ".sqlite", ".db", ".exe", ".dll",
    ".so", ".zip", ".jpg", ".jpeg", ".png", ".gif", ".webp", ".mp4",
    ".mp3", ".pdf",
}
MAX_FILE_SIZE = 1_000_000


class GitHubRateLimitError(RuntimeError):
    pass


def _raise_for_status(response: httpx.Response) -> None:
    try:
        response.raise_for_status()
    except httpx.HTTPStatusError as error:
        if error.response.status_code == 403:
            try:
                body = error.response.json()
                message = (
                    str(body.get("message", "")).lower()
                    if isinstance(body, dict)
                    else ""
                )
            except ValueError:
                message = ""
            if (
                "rate limit" in message
                or error.response.headers.get("x-ratelimit-remaining") == "0"
            ):
                raise GitHubRateLimitError(
                    "GitHub API rate limit exceeded."
                ) from error
        raise


class GitHubRepositoryLoader:
    def __init__(self) -> None:
        self._client = httpx.Client(
            base_url="https://api.github.com",
            headers={
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
                **(
                    {
                        "Authorization": (
                            "Bearer "
                            f"{settings.GITHUB_TOKEN.get_secret_value()}"
                        )
                    }
                    if settings.GITHUB_TOKEN
                    else {}
                ),
            },
            timeout=30.0,
            follow_redirects=True,
        )

    def close(self) -> None:
        self._client.close()

    def _get_repositories(self) -> list[dict]:
        if not settings.GITHUB_USERNAME:
            return []

        url = f"/users/{settings.GITHUB_USERNAME}/repos"
        params: dict[str, str | int] | None = {
            "per_page": 100,
            "sort": "updated",
            "direction": "desc",
            "type": "owner",
        }
        repositories = []
        while url:
            response = self._client.get(url, params=params)
            _raise_for_status(response)
            repositories.extend(
                repo for repo in response.json()
                if repo.get("private") is False
            )
            next_link = response.links.get("next", {}).get("url")
            url = next_link or ""
            params = None
        return repositories

    @staticmethod
    def _should_include(path: str, size: int) -> bool:
        file_path = PurePosixPath(path)
        name = file_path.name.lower()
        extension = file_path.suffix.lower()
        if any(part.lower() in EXCLUDED_DIRECTORIES for part in file_path.parts):
            return False
        if name in EXCLUDED_FILES or extension in EXCLUDED_EXTENSIONS:
            return False
        if any(marker in name for marker in ("secret", "credential", "private_key")):
            return False
        return extension in ALLOWED_EXTENSIONS and size <= MAX_FILE_SIZE

    def load(self) -> list[RagDocument]:
        documents = []
        if not settings.GITHUB_USERNAME:
            logger.info(
                "Skipping GitHub source indexing; GITHUB_USERNAME is not configured."
            )
            return documents
        repositories = self._get_repositories()

        for repository in repositories:
            owner = repository["owner"]["login"]
            repo_name = repository["name"]
            branch = repository.get("default_branch")
            if not branch:
                continue

            try:
                branch_data = self._client.get(
                    f"/repos/{owner}/{repo_name}/branches/{branch}"
                )
                _raise_for_status(branch_data)
                commit_sha = branch_data.json()["commit"]["sha"]
                tree_response = self._client.get(
                    f"/repos/{owner}/{repo_name}/git/trees/{commit_sha}",
                    params={"recursive": "1"},
                    timeout=60.0,
                )
                _raise_for_status(tree_response)
            except httpx.HTTPError as error:
                logger.exception("Could not read the public repository %s.", repo_name)
                raise RuntimeError(
                    f"Could not read the public GitHub repository {repo_name}."
                ) from error

            tree_data = tree_response.json()
            tree = tree_data.get("tree", [])
            if tree_data.get("truncated"):
                raise RuntimeError(
                    f"GitHub truncated the file tree for {repo_name}; "
                    "the RAG index would be incomplete."
                )

            for entry in tree:
                if entry.get("type") != "blob":
                    continue
                path = entry.get("path", "")
                if not self._should_include(path, entry.get("size", 0)):
                    continue
                try:
                    file_response = self._client.get(
                        (
                            "https://raw.githubusercontent.com/"
                            f"{owner}/{repo_name}/{commit_sha}/"
                            f"{quote(path, safe='/')}"
                        ),
                    )
                    _raise_for_status(file_response)
                    content = file_response.content.decode(
                        "utf-8",
                        errors="replace",
                    )
                except httpx.HTTPError as error:
                    logger.exception(
                        "Could not fetch %s from repository %s.",
                        path,
                        repo_name,
                    )
                    raise RuntimeError(
                        f"Could not fetch {path} from repository {repo_name}."
                    ) from error

                if not content.strip():
                    continue
                documents.append(
                    RagDocument(
                        page_content=content,
                        metadata={
                            "source": "github",
                            "source_type": "github_code",
                            "repository": repo_name,
                            "file_path": path,
                            "file_name": PurePosixPath(path).name,
                            "url": (
                                f"{repository['html_url']}/blob/{branch}/{path}"
                            ),
                        },
                    )
                )

        return documents
