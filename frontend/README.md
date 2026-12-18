This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## API configuration

The frontend talks to two independent FastAPI deployments. Portfolio data,
admin actions, PDF uploads, and contact submissions use the portfolio API.
Chat uses the separate RAG API.

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_RAG_API_BASE_URL=http://localhost:8001
```

Set both variables in the Vercel frontend project to the deployed portfolio
API and RAG API origins. These public values are embedded at build time, so
redeploy the frontend after changing them.

Configure the frontend's production origin in both backend services'
`FRONTEND_ORIGINS` environment variable. Include local origins for development
as needed. `NEXT_PUBLIC_RAG_API_BASE_URL` is a URL, not a secret.

## Three Vercel projects

Create three separate Vercel projects from this repository and set their root
directories to `frontend`, `backend`, and `rag-api`. The frontend project
needs the two public API URL variables above.

The portfolio API remains the only service connected to PostgreSQL. The RAG
API accesses portfolio records, PDF bytes, the active index, and chat history
through authenticated server-to-server calls; it does not need its own
database connection. Apply the migration from the `backend` project before
rebuilding the knowledge base:

```powershell
cd backend
alembic upgrade head
```

Set `DATABASE_URL`, `PORTFOLIO_INTERNAL_API_TOKEN`, `RAG_API_URL`, and
`RAG_API_TOKEN` on the portfolio API project. Set `PORTFOLIO_API_URL`,
`PORTFOLIO_INTERNAL_API_TOKEN`, and `RAG_API_TOKEN` on the RAG API project.
The matching token values must be identical across the two projects; keep
them private and never add them to `NEXT_PUBLIC_*` variables. The RAG service
needs `GROQ_API_KEY` for answer generation. Embeddings now run locally with
FastEmbed and a public ONNX model, so Hugging Face inference credits and
`HF_TOKEN` are not needed. `GITHUB_USERNAME` is required to include public
GitHub repositories, while `GITHUB_TOKEN` is optional and helps with GitHub
API rate limits.

The admin documents panel uploads PDFs up to 4 MB and rebuilds the active
index from portfolio records, stored PDFs, and public GitHub source. The build
is staged in PostgreSQL and becomes active only after all chunks are stored;
a failed rebuild preserves the prior index. Existing PDFs uploaded before
the storage migration may have no database copy: those files are skipped with
a warning during rebuild until they are re-uploaded. If GitHub's API rate limit
is reached, GitHub source indexing is skipped with a warning while portfolio
and PDF sources can still be indexed; configure `GITHUB_TOKEN` or retry later.

## Admin configuration

The `/admin` page uses a backend-enforced single-admin session. Configure
`ADMIN_USERNAME` and an `ADMIN_PASSWORD` of at least 16 characters in the
backend environment. Set a stable random `SESSION_SECRET` whenever admin
credentials are enabled (including development) and in production; the
backend refuses to start without it in those cases so restarts do not
invalidate admin sessions.
`FRONTEND_ORIGINS` is a comma-separated allowlist for both CORS and CSRF origin
checks on the portfolio API. The RAG API also uses it to allow browser chat
requests. Set the actual production frontend origin on both services.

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
