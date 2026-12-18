# Separate Vercel deployments

The application is split into three Vercel projects:

| Project | Vercel root directory | Purpose |
| --- | --- | --- |
| Frontend | `frontend` | Next.js website and admin UI |
| Portfolio API | `backend` | Portfolio/admin APIs and the existing PostgreSQL connection |
| RAG API | `rag-api` | Embeddings, ingestion, retrieval, and chat |

The RAG service does not connect directly to PostgreSQL. It calls authenticated
internal endpoints on the portfolio API, which owns PDF bytes, the active
vector index, and chat history. Neither API package installs ChromaDB,
sentence-transformers, or PyTorch.

## 1. Prepare PostgreSQL

Keep using the existing PostgreSQL database. The portfolio API and RAG feature
use the same database; only the portfolio API needs `DATABASE_URL`.

Before deploying the new code, apply the schema migration once from the
`backend` directory. Put the production database URL in `backend/.env` first:

```powershell
cd backend
python -m pip install -r requirements.txt
alembic upgrade head
```

The migration adds PostgreSQL PDF storage and the RAG index, chunk, and chat
tables. Existing PDFs stored only on a local disk are not copied automatically;
re-upload those files in the admin panel after deployment.

## 2. Create the portfolio API project

Import the repository into Vercel and set **Root Directory** to `backend`.
Configure these production environment variables:

- `DATABASE_URL` — the existing PostgreSQL connection string.
- `APP_ENV=production` and `DEBUG=false`.
- `FRONTEND_ORIGINS` — required; the exact deployed frontend origin, such as
  `https://your-frontend.vercel.app`.
- `SESSION_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD`.
- `PORTFOLIO_INTERNAL_API_TOKEN` — shared with the RAG project.
- `RAG_API_URL` — the deployed RAG API origin.
- `RAG_API_TOKEN` — shared with the RAG project.
- `RAG_EMBEDDING_DIMENSIONS=384`.

Deploy this project and copy its deployment origin for the next step.

## 3. Create the RAG API project

Create a second Vercel project from the same repository and set **Root
Directory** to `rag-api`. Configure:

- `PORTFOLIO_API_URL` — the portfolio API origin from step 2.
- `PORTFOLIO_INTERNAL_API_TOKEN` — exactly the same value configured on the
  portfolio API project.
- `RAG_API_TOKEN` — exactly the same value configured on the portfolio API
  project.
- `FRONTEND_ORIGINS` — required; the deployed frontend origin.
- `GROQ_API_KEY` — server-side Groq key for chat generation.
- `PORTFOLIO_OWNER_NAME` — the portfolio owner's name; keep it consistent
  with the portfolio API.
- `EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2` and
  `EMBEDDING_DIMENSIONS=384` — run the open model locally with FastEmbed and
  ONNX Runtime. No Hugging Face inference token or provider credits are needed;
  the public ONNX files download to the function's temporary cache on first
  use. A cold function instance may download them again. Rebuild the index
  after switching from hosted Hugging Face embeddings.
- `GITHUB_USERNAME` — the account whose public repositories should be indexed.
  `GITHUB_TOKEN` is optional and only raises GitHub API rate limits.

Deploy and copy this project's origin. Keep both API tokens and provider keys
server-side; never add them to frontend variables.

## 4. Configure the frontend project

Create the third Vercel project with **Root Directory** set to `frontend`.
Set these build-time environment variables:

- `NEXT_PUBLIC_API_BASE_URL` — portfolio API origin.
- `NEXT_PUBLIC_RAG_API_BASE_URL` — RAG API origin.

Redeploy the frontend after changing either URL. The public URLs are not
secrets; all inter-service tokens remain on the API projects.

`FRONTEND_ORIGINS` is required on both API services; there is no code-defined
production origin fallback. Use the exact frontend origin, with no path or
trailing slash. For multiple origins, use a comma-separated list. The local
`.env.example` files include the localhost development origins.

## 5. Verify the deployment

1. Open `/health` on both APIs and confirm each reports a healthy status.
2. Log into the frontend admin panel and upload a PDF no larger than 4 MB.
3. Use **Rebuild RAG index** and confirm the admin panel reports stored vectors.
4. Ask a portfolio question in chat and confirm it receives a grounded answer.
5. If chat fails, check the RAG deployment logs and verify its two shared
   tokens, `PORTFOLIO_API_URL`, `GROQ_API_KEY`, and frontend origin. The
   embedding model downloads publicly on first invocation; no inference
   provider credit is required.

Each Vercel project has an independent deployment and environment settings.
Redeploy the affected project after changing its variables.

## Local development

Copy `backend/.env.example` to `backend/.env` and
`rag-api/.env.example` to `rag-api/.env`, then fill in the required settings.
Install each service's dependencies in its own virtual environment:

```powershell
cd backend
uv run --with-requirements requirements.txt uvicorn app.main:app --reload --port 8000
```

```powershell
cd rag-api
uv run --with-requirements requirements.txt uvicorn rag_api.main:app --reload --port 8001
```

Run each command from its project directory. `uv run` must be given that
project's `requirements.txt`; without `--with-requirements`, it cannot see
packages declared only in the requirements file.

The frontend's `frontend/.env.local` should point to those local origins:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_RAG_API_BASE_URL=http://localhost:8001
```
