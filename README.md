# Profile AI — RAG-Powered Developer Portfolio

> **Current deployment architecture:** the portfolio and RAG APIs now deploy
> separately from `backend` and `rag-api`, with PostgreSQL-backed RAG storage.
> Follow [DEPLOYMENT.md](./DEPLOYMENT.md) for current setup steps; this release
> note describes the previous monolithic ChromaDB deployment.

> An AI-enabled developer portfolio combining a modular Next.js experience with a FastAPI Retrieval-Augmented Generation (RAG) assistant. Visitors can explore portfolio information, ask questions grounded in indexed knowledge, and contact the portfolio owner through an email workflow.

![Release](https://img.shields.io/badge/release-1-blue) ![Frontend](https://img.shields.io/badge/frontend-Next.js%20%7C%20React%20%7C%20TypeScript-black) ![Backend](https://img.shields.io/badge/backend-FastAPI-009688) ![RAG](https://img.shields.io/badge/AI-RAG%20%7C%20LangChain-purple)

## Contents

- [Overview](#overview)
- [Release 1 scope](#release-1-scope)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Workflows](#workflows)
- [Data and persistence design](#data-and-persistence-design)
- [API reference](#api-reference)
- [Repository structure](#repository-structure)
- [Local setup](#local-setup)
- [Environment configuration](#environment-configuration)
- [Run locally](#run-locally)
- [Security and operational considerations](#security-and-operational-considerations)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)

## Overview

Profile AI is a portfolio website with an integrated conversational assistant. The frontend presents professional information through a responsive, motion-rich interface. The assistant uses RAG to retrieve relevant passages from the portfolio knowledge base before generating an answer.

The application separates responsibilities:

- **Next.js frontend:** portfolio UI, assistant interface, and contact form.
- **FastAPI backend:** HTTP APIs, request validation, RAG orchestration, and contact handling.
- **ChromaDB:** persistent vector index for semantic retrieval over portfolio knowledge.
- **SQLite:** chat messages grouped by conversation `session_id`.
- **Groq ChatGroq:** language model generation using retrieved context and conversation history.
- **Resend:** email delivery provider for contact messages.

> This README describes Release 1. Exact text-splitter parameters, ChromaDB collection and persistence path, and the configured Groq model should be confirmed against the checked-in source code before release publication.

## Release 1 scope

### Portfolio UI

The portfolio UI may include Hero, About, Skills, Experience, Projects, Resume, AI Assistant, Contact, and Footer sections, depending on the current frontend build. The design direction is dark/futuristic, with electric blue/cyan accents, selective glassmorphism, animations, responsive behavior, and interactive feedback.

### AI assistant

- `POST /api/chat` accepts a required question and optional `session_id`.
- A new session UUID is generated when `session_id` is omitted.
- Recent chat messages are retrieved from SQLite.
- Relevant knowledge chunks are retrieved from ChromaDB.
- LangChain assembles prompt/context and calls Groq ChatGroq.
- User and assistant messages are persisted in SQLite.
- The response returns `session_id`, `question`, and `answer`.

### Contact workflow

- Contact form collects name, email, subject, and message.
- Frontend submits JSON to `POST /api/contact`.
- FastAPI validates the request and coordinates email delivery through Resend.
- Frontend shows loading, success, and failure feedback.

## Technology stack

| Layer | Technologies | Responsibility |
|---|---|---|
| Frontend framework | Next.js, React | Portfolio UI and routing |
| Frontend language | TypeScript | Typed UI and API integration |
| Styling | Tailwind CSS | Responsive styling |
| Animation | Motion | Transitions, scroll reveals, interaction animation |
| Icons | Lucide React | Interface iconography |
| Backend | FastAPI | REST API and request orchestration |
| Validation | Pydantic | Request/response validation |
| RAG orchestration | LangChain | Prompt templates, retrieval and generation chain |
| Embeddings | `sentence-transformers/all-MiniLM-L6-v2` | Dense vectors for chunks and queries |
| Vector database | ChromaDB | Persistent semantic knowledge index |
| LLM provider | Groq ChatGroq | Answer generation |
| Chat storage | SQLite | Session message history |
| Email | Resend | Contact form email delivery |

## System architecture

### High-level component diagram

```mermaid
flowchart LR
    Visitor[Portfolio Visitor]
    subgraph Client[Browser / Client]
      UI[Next.js Portfolio UI]
      ChatUI[AI Assistant UI]
      ContactUI[Contact Form]
    end
    subgraph API[Backend — FastAPI]
      ChatRoute[POST /api/chat]
      ContactRoute[POST /api/contact]
      RAG[RAG Generator / Orchestrator]
      Retriever[Semantic Retriever]
      History[Chat History Service]
      ContactSvc[Contact Email Service]
    end
    subgraph Stores[Data and External Services]
      KB[Portfolio Knowledge Files]
      Chroma[(ChromaDB Vector Store)]
      SQLite[(SQLite Chat History)]
      Groq[Groq ChatGroq API]
      Resend[Resend API]
      Mailbox[Recipient Mailbox]
    end
    Visitor --> UI
    UI --> ChatUI
    UI --> ContactUI
    ChatUI -->|HTTP JSON| ChatRoute
    ContactUI -->|HTTP JSON| ContactRoute
    ChatRoute --> History
    History <--> SQLite
    ChatRoute --> RAG
    RAG --> Retriever
    Retriever <--> Chroma
    RAG -->|Prompt + context + history| Groq
    Groq --> RAG
    RAG --> ChatRoute
    ChatRoute --> ChatUI
    ContactRoute --> ContactSvc
    ContactSvc --> Resend --> Mailbox
    KB -. indexing pipeline .-> Chroma
```

### Component responsibilities

| Component | Responsibility |
|---|---|
| Frontend | Displays portfolio content and visitor interaction controls |
| `app/main.py` | FastAPI setup, lifespan, CORS, and router registration |
| `app/api/chat.py` | Chat models and endpoint orchestration |
| RAG retriever | Similarity search over ChromaDB chunks |
| RAG generator | Context/prompt assembly, LLM invocation, response parsing |
| Chat history service | SQLite initialization, history lookup, and message insertion |
| Contact route/service | Validate contact payload and request email delivery |
| Config module | Application settings and secret configuration |

## Workflows

### 1. Knowledge ingestion and indexing

The knowledge corpus includes portfolio JSON content and GitHub repository/code material. PDF ingestion may also exist in the active backend code; confirm the loader and ingestion entry point before documenting PDF as an enabled release capability.

```mermaid
flowchart TD
    Sources[Knowledge Sources<br/>Portfolio JSON / GitHub files / supported PDFs]
    Loader[Document Loader]
    Normalize[Read and normalize content]
    Split[RecursiveCharacterTextSplitter<br/>chunk size + overlap]
    Embed[Embedding Model<br/>all-MiniLM-L6-v2]
    Vectors[Generate dense vectors]
    Store[(Persistent ChromaDB)]
    Ready[Searchable vector index]
    Sources --> Loader --> Normalize --> Split --> Embed --> Vectors --> Store --> Ready
```

Steps:

1. Load source files from the knowledge base.
2. Convert source content into LangChain `Document` objects with text and metadata.
3. Split larger documents into smaller chunks with overlap.
4. Generate embedding vectors for the chunks.
5. Persist chunk text, vectors, and applicable metadata in ChromaDB.
6. The retriever can search the index semantically at request time.

Indexing is separate from a chat request, so the full corpus is not embedded for every question.

### 2. AI chat request runtime

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant UI as Next.js Chat UI
    participant API as FastAPI POST /api/chat
    participant HS as Chat History Service
    participant DB as SQLite
    participant RET as Retriever
    participant CH as ChromaDB
    participant GEN as RAG Generator
    participant LLM as Groq ChatGroq
    Visitor->>UI: Enter question
    UI->>API: question + optional session_id
    API->>API: Validate request (Pydantic)
    API->>API: Reuse session_id or create UUID
    API->>HS: Fetch recent session messages
    HS->>DB: Query session messages
    DB-->>HS: Recent history
    HS-->>API: Chronological history
    API->>GEN: Question + history
    GEN->>RET: Retrieve(question)
    RET->>CH: Similarity search (k=4)
    CH-->>RET: Relevant chunks
    RET-->>GEN: Retrieved documents
    GEN->>GEN: Assemble context and prompt
    GEN->>LLM: Instructions + history + context + question
    LLM-->>GEN: Generated response
    GEN-->>API: Parsed answer text
    API->>HS: Save user question and assistant answer
    HS->>DB: Insert two message records
    API-->>UI: session_id + question + answer
    UI-->>Visitor: Render answer
```

Runtime notes:

- FastAPI/Pydantic validates the incoming request.
- A UUID is generated when no `session_id` is supplied; an existing ID is reused otherwise.
- Documented history behavior fetches up to the latest 10 messages and returns them in chronological order.
- Retriever returns top four candidates (`k=4`) from ChromaDB.
- Prompt combines instructions, recent history, retrieved portfolio context, and the current question.
- Documented temperature is `0`; verify the model name from configuration.
- User and assistant messages are saved as separate SQLite records.
- Client should retain the returned `session_id` and submit it on follow-up questions.

### 3. Contact form workflow

```mermaid
flowchart TD
    Start([Visitor opens Contact section]) --> Fill[Enter name, email, subject, message]
    Fill --> ClientCheck{Client validation passes?}
    ClientCheck -- No --> ClientError[Show validation feedback] --> Fill
    ClientCheck -- Yes --> Submit[POST /api/contact with JSON]
    Submit --> BackendCheck{FastAPI validation passes?}
    BackendCheck -- No --> ValidationError[Return validation error] --> Fail[Show failure feedback]
    BackendCheck -- Yes --> Config{Email config available?}
    Config -- No --> ConfigError[Configuration/provider error] --> Fail
    Config -- Yes --> Send[Contact service calls Resend]
    Send --> Provider{Provider accepts request?}
    Provider -- No --> Fail
    Provider -- Yes --> Success[Show success feedback and clear form]
    Success --> End([End])
```

Frontend release documentation identifies `components/portfolio/contact-section.tsx`. The API base URL is sourced from `NEXT_PUBLIC_API_BASE_URL`, with a local fallback of `http://localhost:8000`.

Documented backend validation constraints:

- Subject minimum length: 3 characters.
- Message minimum length: 10 characters.
- Message maximum length: 5,000 characters.

Successful delivery depends on backend environment configuration and Resend sender/recipient restrictions.

### 4. Application startup and persistence

```mermaid
flowchart TD
    Start([Process starts]) --> App[FastAPI application entrypoint]
    App --> Lifespan[Application lifespan startup]
    Lifespan --> Init[initialize_database]
    Init --> Table[Create chat_messages table if absent]
    Table --> Index[Create session_id/id index if absent]
    Index --> SQLite[(SQLite chat_history.db)]
    SQLite --> Ready[Application ready]
    Ready --> Request[Incoming API request]
```

The documented SQLite path is `backend/data/chat_history.db`. ChromaDB has a separate persistence role and path; verify the path in the implementation.

## Data and persistence design

### ChromaDB — portfolio knowledge index

ChromaDB stores vectorized knowledge chunks for semantic retrieval.

| Conceptual field | Description |
|---|---|
| Chunk text | Passage extracted from portfolio source content |
| Embedding | Dense vector generated by MiniLM |
| Metadata | Source/file attributes, when provided by loader |

ChromaDB answers: **“Which portfolio passages are semantically relevant to this question?”**

### SQLite — chat history

The documented `chat_messages` table has this conceptual shape:

| Column | Purpose |
|---|---|
| `id` | Auto-increment message identifier |
| `session_id` | Groups messages within a conversation |
| `role` | Role such as `user` or `assistant` |
| `content` | Message text |
| `created_at` | UTC timestamp |

SQLite answers: **“What messages were exchanged in this chat session?”** These databases serve different purposes and are not duplicates.

`session_id` is a conversation grouping identifier, not an authentication token or identity proof.

### Release 2 planned database direction (not implemented in Release 1)

Release 2 is planned to use Neon PostgreSQL as the canonical structured portfolio data store. A future implementation may store Projects, Experience, Education, and Skills in PostgreSQL, expose them through FastAPI data endpoints, and synchronize relevant text into ChromaDB for RAG. SQLite chat persistence remains separate unless a later migration is explicitly implemented.

## API reference

### `POST /api/chat`

Request:

```json
{
  "question": "What backend projects have been built?",
  "session_id": "optional-existing-session-uuid"
}
```

Response shape documented for Release 1:

```json
{
  "session_id": "generated-or-reused-session-uuid",
  "question": "What backend projects have been built?",
  "answer": "Assistant response text"
}
```

### `POST /api/contact`

Request:

```json
{
  "name": "Visitor Name",
  "email": "visitor@example.com",
  "subject": "Project Inquiry",
  "message": "I would like to discuss a project."
}
```

The response depends on validation and email provider outcome. The frontend handles success, validation errors, other HTTP failures, and network failures.

During local development, inspect live schemas and routes through FastAPI Swagger UI at `http://localhost:8000/docs`.

## Repository structure

Representative monorepo layout; adapt the paths to match the actual repository files:

```text
profile-ai/
├── frontend/
│   ├── app/
│   ├── components/
│   │   └── portfolio/
│   │       └── contact-section.tsx
│   ├── features/
│   ├── lib/
│   ├── public/
│   ├── package.json
│   └── .gitignore
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat.py
│   │   │   └── contact.py
│   │   ├── core/
│   │   │   └── config.py
│   │   ├── rag/
│   │   │   ├── ingestion/
│   │   │   ├── processing/
│   │   │   ├── indexing/
│   │   │   ├── retrieval/
│   │   │   ├── generation/
│   │   │   └── pipeline/
│   │   ├── services/
│   │   │   └── chat_history.py
│   │   └── main.py
│   ├── data/                 # local runtime data; do not commit
│   ├── knowledge_base/
│   │   ├── education/
│   │   ├── experience/
│   │   ├── github/
│   │   ├── personal/
│   │   └── projects/
│   ├── requirements.txt
│   └── .gitignore
├── .gitignore
└── README.md
```

## Local setup

### Prerequisites

- Git
- Node.js and npm compatible with the frontend `package.json`
- Python version compatible with backend dependencies
- Groq API key
- Resend API key and valid sender/recipient configuration for contact email

### Clone repository

```bash
git clone https://github.com/<YOUR_GITHUB_USERNAME>/profile-ai.git
cd profile-ai
```

### Backend setup (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Create `backend/.env` using the variable names expected by the actual `app/core/config.py` and contact service.

### Frontend setup

In a separate terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

## Environment configuration

**Do not commit secrets or `.env` files.** Configure deployment secrets through the hosting provider's secret manager.

Contact documentation identifies these environment variables:

```env
RESEND_API_KEY=replace_with_secret
CONTACT_SENDER_EMAIL=Profile AI <verified-sender@example.com>
CONTACT_RECEIVER_EMAIL=recipient@example.com
```

The backend also requires a Groq API key. Use the exact key name defined in `app/core/config.py` (verify the source; do not assume a name). Frontend configuration:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser bundle; do not put private credentials there.

## Run locally

### Backend

From `backend/`, with the virtual environment activated:

```powershell
python -m uvicorn app.main:app --reload
```

- API base: `http://localhost:8000`
- Swagger UI: `http://localhost:8000/docs`

### Frontend

From `frontend/`:

```powershell
npm run dev
```

Open the local URL printed by Next.js (commonly `http://localhost:3000`).

### Local request/data path

```mermaid
flowchart LR
    Browser[Browser — localhost:3000] --> Next[Next.js frontend]
    Next -->|POST /api/chat or /api/contact| API[FastAPI — localhost:8000]
    API <--> Chroma[(ChromaDB)]
    API <--> SQLite[(SQLite)]
    API --> Groq[Groq API]
    API --> Resend[Resend API]
```

## Security and operational considerations

- Never commit `.env`, API keys, access tokens, or database credentials. Rotate/revoke a secret if it is accidentally exposed.
- Configure CORS with explicit allowed origins for local and deployed environments.
- `session_id` does not authenticate a visitor or enforce ownership.
- Define public vs. private portfolio information and filter sensitive content before indexing.
- Treat retrieved context as factual grounding; the model should state when evidence is insufficient.
- Add rate limiting and abuse protection before exposing public APIs widely.
- Avoid logging secrets or unnecessary contact details.
- Ensure SQLite and ChromaDB paths use suitable persistent storage in deployment.
- Use verified sender/domain settings for email delivery.
- Maintain dependencies and update them deliberately.

## Known limitations

1. Authentication and session ownership are not enforced; `session_id` is not identity verification.
2. A public/private portfolio-field filtering policy is not documented as implemented.
3. Follow-up questions are not currently rewritten into standalone retrieval queries. History may help answer generation but does not necessarily improve retrieval.
4. A retrieval precision/recall and answer-faithfulness evaluation suite is not documented as implemented.
5. Rate limits, structured logging, monitoring, backup policy, and deployment persistence hardening remain improvement areas.
6. Exact splitter parameters, ChromaDB collection/path, and configured Groq model should be checked against source code.

## Roadmap

The roadmap below is planning, not a claim that these features are already implemented.

| Release | Planned focus |
|---|---|
| Release 1 | Existing RAG backend, portfolio frontend, chat integration, contact form |
| Release 2 | Neon PostgreSQL for structured portfolio data, FastAPI data APIs, RAG index synchronization |
| Release 3 | GitHub repository intelligence |
| Release 4 | AI project explainer |
| Release 5 | Resume analyzer / recruiter assistant |
| Release 6 | Knowledge-base administration interface |
| Release 7 | Advanced AI agent integrations |

## Development principles

- Keep frontend features modular and reusable.
- Separate backend concerns (API, ingestion, processing, indexing, retrieval, generation, and services).
- Deliver features in scoped releases.
- Update README diagrams when architecture, routes, or persistence change.
- Distinguish implemented behavior from future plans and validate details against actual source code.

## License

Add a license file and license statement if the project is intended to be distributed under a specific license.
