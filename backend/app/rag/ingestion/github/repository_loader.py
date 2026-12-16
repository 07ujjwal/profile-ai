from pathlib import Path

from langchain_core.documents import Document

from app.rag.ingestion.github.client import GitHubClient


class GitHubRepositoryLoader:

    # Source code and useful project configuration extensions
    ALLOWED_EXTENSIONS = {
        ".py",
        ".js",
        ".jsx",
        ".ts",
        ".tsx",
        ".html",
        ".css",
        ".scss",
        ".sass",
        ".json",
        ".yaml",
        ".yml",
        ".toml",
        ".md",
        ".sql",
        ".java",
        ".c",
        ".cpp",
        ".h",
        ".hpp",
        ".cs",
        ".go",
        ".rs",
        ".php",
        ".rb",
        ".sh",
        ".bat",
        ".ps1",
        ".xml",
        ".ipynb",
        ".dockerfile",
    }

    EXCLUDED_DIRECTORIES = {
        ".git",
        "node_modules",
        ".venv",
        "venv",
        "__pycache__",
        "dist",
        "build",
        ".next",
        "coverage",
        "site-packages",
        "vendor",
    }

    EXCLUDED_FILES = {
        ".env",
        ".env.local",
        ".env.production",
        "package-lock.json",
        "yarn.lock",
        "pnpm-lock.yaml",
        "poetry.lock",
        "uv.lock",
    }

    EXCLUDED_EXTENSIONS = {
        ".pem",
        ".key",
        ".p12",
        ".pfx",
        ".sqlite",
        ".db",
        ".exe",
        ".dll",
        ".so",
        ".zip",
        ".jpg",
        ".jpeg",
        ".png",
        ".gif",
        ".webp",
        ".mp4",
        ".mp3",
        ".pdf",
    }

    MAX_FILE_SIZE = 1_000_000  # 1 MB per file

    def __init__(self):
        self.github_client = GitHubClient()

        # backend/knowledge_base/github/raw
        self.storage_path = (
            Path(__file__).resolve().parents[4]
            / "knowledge_base"
            / "github"
            / "raw"
        )

        self.storage_path.mkdir(
            parents=True,
            exist_ok=True,
        )

    def should_download_file(self, file_info):
        file_path = file_info["path"]

        path = Path(file_path)

        # Exclude files inside unwanted directories
        if any(
            part.lower() in self.EXCLUDED_DIRECTORIES
            for part in path.parts
        ):
            return False

        file_name = path.name.lower()
        extension = path.suffix.lower()

        # Exclude secrets and lock files
        if file_name in self.EXCLUDED_FILES:
            return False

        # Exclude secret-like filenames
        if (
            "secret" in file_name
            or "credential" in file_name
            or "private_key" in file_name
        ):
            return False

        # Exclude binary and unwanted files
        if extension in self.EXCLUDED_EXTENSIONS:
            return False

        # Only include supported source/config/documentation files
        if extension not in self.ALLOWED_EXTENSIONS:
            return False

        # Exclude very large files
        if file_info.get("size", 0) > self.MAX_FILE_SIZE:
            return False

        return True

    def load(self):
        repositories = (
            self.github_client.get_user_repositories()
        )

        documents = []

        for repo in repositories:

            repo_name = repo["name"]
            owner = repo["owner"]["login"]
            default_branch = repo.get("default_branch")

            if not default_branch:
                print(f"Skipping {repo_name}: no default branch")
                continue

            print(f"\nProcessing repository: {repo_name}")

            try:
                file_tree = (
                    self.github_client.get_repository_tree(
                        owner=owner,
                        repo_name=repo_name,
                        default_branch=default_branch,
                    )
                )

            except Exception as error:
                print(
                    f"Failed to fetch tree for {repo_name}: "
                    f"{error}"
                )
                continue

            repo_folder = self.storage_path / repo_name

            downloaded_count = 0

            for file_info in file_tree:

                # Only process regular files
                if file_info.get("type") != "blob":
                    continue

                if not self.should_download_file(file_info):
                    continue

                file_path = file_info["path"]
                blob_sha = file_info["sha"]

                try:
                    content = (
                        self.github_client.get_file_content(
                            owner=owner,
                            repo_name=repo_name,
                            blob_sha=blob_sha,
                        )
                    )

                    if not content.strip():
                        continue

                    # Preserve the repository's folder structure
                    local_file_path = repo_folder / file_path

                    local_file_path.parent.mkdir(
                        parents=True,
                        exist_ok=True,
                    )

                    local_file_path.write_text(
                        content,
                        encoding="utf-8",
                    )

                    github_file_url = (
                        f"{repo['html_url']}/blob/"
                        f"{default_branch}/{file_path}"
                    )

                    metadata = {
                        "source": "github",
                        "repository": repo_name,
                        "owner": owner,
                        "file_path": file_path,
                        "local_path": str(local_file_path),
                        "url": github_file_url,
                        "language": repo.get("language") or "Unknown",
                        "description": repo.get("description") or "",
                    }

                    document = Document(
                        page_content=content,
                        metadata=metadata,
                    )

                    documents.append(document)

                    downloaded_count += 1

                    print(f"Downloaded: {file_path}")

                except Exception as error:
                    print(
                        f"Failed to download {file_path}: "
                        f"{error}"
                    )

            print(
                f"Finished {repo_name}: "
                f"{downloaded_count} files downloaded"
            )

        print(
            f"\nTotal LangChain documents created: "
            f"{len(documents)}"
        )

        return documents
