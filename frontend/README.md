This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Profile API

The public portfolio reads projects, skills, experience, education, and
certifications from the FastAPI backend. Chat and contact submissions use the
same API client.

Set `NEXT_PUBLIC_API_BASE_URL` in `frontend/.env.local` to the backend origin,
for example:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Local development defaults to `http://localhost:8000`. Production builds
default to the deployed API at `https://profile-ai-1-d4wa.onrender.com`; set
`NEXT_PUBLIC_API_BASE_URL` in Vercel to that API origin to make the deployment
configuration explicit. Next.js reads this public variable at build time, so
redeploy the frontend after changing it.

The backend's default `FRONTEND_ORIGINS` allowlist includes local development
origins (`http://localhost:3000` and `http://127.0.0.1:3000`) and the deployed
frontend (`https://profile-ai-mauve.vercel.app`). If `FRONTEND_ORIGINS` is set
in Render, it overrides the code default: set it to the comma-separated
allowlist
`http://localhost:3000,http://127.0.0.1:3000,https://profile-ai-mauve.vercel.app`
and redeploy the backend. The backend uses this allowlist for both CORS and
admin CSRF origin checks.

The documents API is registered for authenticated admin use. Backend
create/update/delete, document upload/delete, and ingestion operations require
the admin session and CSRF token; document reads require the admin session.
Do not remove these server-side checks.

Chat searches the active ChromaDB index, not the live API on every question.
The rebuild loads structured PostgreSQL portfolio records, uploaded PDFs, and
GitHub source files already downloaded to the backend. Run GitHub ingestion
before rebuilding if repository files should be searchable. Portfolio record
changes and PDF uploads do not automatically update the index: upload the PDF,
then use the admin document panel's explicit rebuild action. It builds and
activates a replacement ChromaDB collection. Each rebuild also indexes a
minimal identity record using
`PORTFOLIO_OWNER_NAME` (default `Ujjwal Kumar Singh`), so the assistant can say
whose portfolio it represents without inventing biographical details.

The RAG rebuild now stages a new Chroma collection and switches the active
collection only after all chunks have been written. A failed rebuild leaves the
previous index active. Embeddings are loaded once per backend worker. Retrieval
uses the configured top-k and relevance floor (`RAG_RETRIEVAL_K`, default `12`;
`RAG_MIN_RELEVANCE_SCORE`, default `0.15`). Tune the score floor against a
representative set of portfolio questions before raising it.
Optionally set a read-only Hugging Face `HF_TOKEN` in `backend/.env`; the backend
uses it only when initializing the embedding model, for model downloads and
Hub rate limits. It does not change embedding accuracy or need to be exposed to
the frontend. Restart the backend after changing it.

ChromaDB uses local persistent storage (`CHROMA_PERSIST_DIRECTORY`, default
`./knowledge_base/chroma_db` under `backend`; an existing legacy location is
preserved if present). Production must provide durable storage for that
directory. The current local Chroma deployment is intended
for a single backend instance; use a hosted/shared vector database before
running multiple backend replicas. Staged and previous collections are kept
to avoid disrupting in-flight reads; plan periodic cleanup after backing up
the active collection.

## Admin configuration

The `/admin` page uses a backend-enforced single-admin session. Configure
`ADMIN_USERNAME` and an `ADMIN_PASSWORD` of at least 16 characters in the
backend environment. Set a stable random `SESSION_SECRET` whenever admin
credentials are enabled (including development) and in production; the
backend refuses to start without it in those cases so restarts do not
invalidate admin sessions.
`FRONTEND_ORIGINS` is a comma-separated allowlist for both CORS and CSRF origin
checks. The backend default includes
`http://localhost:3000,http://127.0.0.1:3000,https://profile-ai-mauve.vercel.app`.
If `FRONTEND_ORIGINS` is configured in Render, set the same comma-separated
value in that service's environment and redeploy; the environment setting
overrides the code default.

For cross-site admin requests, the backend defaults the session cookie to
`SameSite=None` in production and `Lax` in development. Production cookies are
also marked secure. An explicit `SESSION_COOKIE_SAMESITE` environment value
overrides that default. Configure rate limiting for `/api/admin/login` at the
reverse proxy before production deployment. Never commit credentials or
session secrets.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
