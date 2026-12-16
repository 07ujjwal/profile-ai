
import requests

from app.core.config import settings


class GitHubClient:
    def __init__(self):
        self.base_url = "https://api.github.com"

        self.session = requests.Session()

        self.session.headers.update({
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        })

        if settings.GITHUB_TOKEN:
            self.session.headers.update({
                "Authorization": f"Bearer {settings.GITHUB_TOKEN}"
            })

    def get_user_repositories(self):
        """Fetch all repositories accessible to the authenticated user."""

        url = f"{self.base_url}/user/repos"

        params = {
            "per_page": 100,
            "sort": "updated",
            "direction": "desc",
            "affiliation": "owner",
            "visibility": "all",
        }

        repositories = []

        while url:
            response = self.session.get(
                url,
                params=params,
                timeout=30,
            )

            response.raise_for_status()

            repositories.extend(response.json())

            url = response.links.get("next", {}).get("url")
            params = None

        return repositories


    def get_repository_tree(self, owner, repo_name, default_branch):
        """
        Fetch the recursive file tree of a repository.
        """

        # First, fetch the latest commit SHA of the default branch
        branch_url = (
            f"{self.base_url}/repos/{owner}/{repo_name}"
            f"/branches/{default_branch}"
        )

        branch_response = self.session.get(
            branch_url,
            timeout=30,
        )

        branch_response.raise_for_status()

        commit_sha = branch_response.json()["commit"]["sha"]

        # Fetch the recursive Git tree
        tree_url = (
            f"{self.base_url}/repos/{owner}/{repo_name}"
            f"/git/trees/{commit_sha}"
        )

        tree_response = self.session.get(
            tree_url,
            params={"recursive": "1"},
            timeout=60,
        )

        tree_response.raise_for_status()

        tree_data = tree_response.json()

        if tree_data.get("truncated"):
            print(
                f"WARNING: GitHub returned a truncated tree "
                f"for {repo_name}"
            )

        return tree_data.get("tree", [])

    def get_file_content(self, owner, repo_name, blob_sha):
        """
        Download the raw content of a GitHub file using its blob SHA.
        """

        blob_url = (
            f"{self.base_url}/repos/{owner}/{repo_name}"
            f"/git/blobs/{blob_sha}"
        )

        headers = {
            "Accept": "application/vnd.github.raw+json"
        }

        response = self.session.get(
            blob_url,
            headers=headers,
            timeout=30,
        )

        response.raise_for_status()

        return response.content.decode("utf-8", errors="replace")
