import os
from pathlib import Path
import sys
import unittest

os.environ.setdefault("GITHUB_USERNAME", "test-user")
os.environ["FRONTEND_ORIGINS"] = "http://localhost:3000"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi import HTTPException
from starlette.requests import Request

from app.core.admin_auth import (
    ADMIN_SESSION_KEY,
    ALLOWED_ORIGINS,
    CSRF_HEADER,
    CSRF_SESSION_KEY,
    require_admin_csrf,
)
from app.core.config import (
    parse_frontend_origins,
    resolve_session_cookie_samesite,
)


class AdminAuthTests(unittest.TestCase):
    def test_frontend_origins_are_parsed_from_comma_separated_env(self) -> None:
        self.assertEqual(
            parse_frontend_origins(
                " http://localhost:3000/ , https://portfolio.example "
            ),
            ["http://localhost:3000", "https://portfolio.example"],
        )

    def test_frontend_origin_paths_are_rejected(self) -> None:
        with self.assertRaisesRegex(ValueError, "without paths"):
            parse_frontend_origins("https://portfolio.example/admin")

    def test_session_cookie_policy_supports_cross_site_production(self) -> None:
        self.assertEqual(
            resolve_session_cookie_samesite("production", None),
            "none",
        )
        self.assertEqual(
            resolve_session_cookie_samesite("development", None),
            "lax",
        )
        self.assertEqual(
            resolve_session_cookie_samesite("production", "strict"),
            "strict",
        )

    def make_request(
        self,
        *,
        session: dict[str, object] | None = None,
        origin: str = ALLOWED_ORIGINS[0],
        csrf_token: str | None = "valid-token",
    ) -> Request:
        headers = [(b"origin", origin.encode("utf-8"))]
        if csrf_token is not None:
            headers.append(
                (
                    CSRF_HEADER.lower().encode("ascii"),
                    csrf_token.encode("utf-8"),
                )
            )

        return Request(
            {
                "type": "http",
                "method": "POST",
                "path": "/api/admin/resource",
                "headers": headers,
                "session": session or {},
            }
        )

    def authorized_session(self) -> dict[str, object]:
        return {
            ADMIN_SESSION_KEY: True,
            CSRF_SESSION_KEY: "valid-token",
        }

    def test_accepts_authenticated_request_with_trusted_origin_and_csrf(self) -> None:
        request = self.make_request(session=self.authorized_session())

        self.assertIsNone(require_admin_csrf(request))

    def test_rejects_unauthenticated_request(self) -> None:
        with self.assertRaises(HTTPException) as error:
            require_admin_csrf(self.make_request())

        self.assertEqual(error.exception.status_code, 401)

    def test_rejects_untrusted_origin(self) -> None:
        request = self.make_request(
            session=self.authorized_session(),
            origin="https://attacker.example",
        )

        with self.assertRaises(HTTPException) as error:
            require_admin_csrf(request)

        self.assertEqual(error.exception.status_code, 403)

    def test_rejects_invalid_csrf_token(self) -> None:
        request = self.make_request(
            session=self.authorized_session(),
            csrf_token="invalid-token",
        )

        with self.assertRaises(HTTPException) as error:
            require_admin_csrf(request)

        self.assertEqual(error.exception.status_code, 403)


if __name__ == "__main__":
    unittest.main()
