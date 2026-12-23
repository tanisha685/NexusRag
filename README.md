# NexusRAG – Multi-Tenant AI Knowledge Management Platform

**An AI-powered enterprise knowledge platform that enables organizations to securely connect, manage, and query their internal data through Retrieval-Augmented Generation (RAG).**
<hr/>
<img width="946" height="427" alt="Screenshot 2026-12-23 225624" src="https://github.com/user-attachments/assets/5dae6f32-2fea-45ac-85ef-33e04ba734bc" />


NexusRAG transforms organizational documents and connected data sources into a permission-aware AI knowledge assistant. It combines semantic search, document ingestion, LLM-powered responses, source citations, and organization-level access control in a unified SaaS application.

---

## Overview

Organizations often store critical information across multiple platforms, making it difficult for employees to find accurate and relevant answers.

NexusRAG addresses this problem by providing a centralized AI workspace where teams can connect their knowledge sources, upload documents, and ask natural-language questions.

Unlike a basic document chatbot, NexusRAG incorporates multi-tenancy, subscription-based access, document-level permissions, and audit logging.
<hr>
<img width="958" height="477" alt="Screenshot 2026-12-23 225735" src="https://github.com/user-attachments/assets/5c8a7d1b-4b68-4194-8c37-39a1d413ee86" />
<hr>
<center><img width="771" height="409" alt="Screenshot 2026-12-23 225643" src="https://github.com/user-attachments/assets/48e1617c-b23a-46a2-97fb-3d2d94908dd8" /></center>


## Key Features

### 1. Multi-Tenant SaaS Architecture
- Dedicated organization workspaces.
- Organization-level data isolation.
- Role-based access control for administrators and members.
- JWT-based authentication and secure password hashing.
- Organization-specific Qdrant collections.

### 2. Intelligent RAG Pipeline
- Document ingestion, parsing, and chunking.
- Semantic embeddings using Sentence Transformers.
- Vector similarity search with Qdrant.
- Context-grounded LLM responses.
- Source citations with relevance scores.
- Configurable retrieval parameters.
- Optional answer-quality reflection.

### 3. Document Management & Data Connectors
- Upload individual files or entire folders.
- Support for PDF, DOCX, PPTX, TXT, Markdown, HTML, CSV, JSON, YAML, and source-code files.
- Connector catalog for Google Drive, Notion, Slack, Confluence, AWS S3, and PostgreSQL.
- Selective read-only source scopes.
- Document-level AI access controls.
- Company-wide and administrator-only document visibility.

### 4. Access Control & Data Security
- Organization-aware retrieval filtering.
- Role-based document visibility.
- Immediate vector deletion when AI access is revoked.
- Connector disconnection and associated vector cleanup.
- Protected API endpoints.
- Subscription-based workspace access.

### 5. Subscription & Billing Management
- Starter, Growth, and Enterprise plans.
- Monthly and annual billing options.
- Checkout workflow with simulated payment processing.
- Subscription management and cancellation.
- Invoice generation and persistent billing history.

### 6. Team Management & Analytics
- Invite and remove workspace members.
- Workspace usage statistics.
- Query audit history.
- Document ingestion logs.
- Organization-level analytics.

### 7. Flexible LLM Integration
Supports multiple LLM providers:
- **Ollama:** Local inference using Gemma 3 (4B).
- **OpenAI-compatible APIs:** Configurable providers such as Groq and OpenRouter.
- **Anthropic:** Optional Claude integration.

The application can also fall back to grounded extractive synthesis when an external LLM provider is unavailable.

### 8. Monitoring & Deployment
- Docker-based deployment.
- Docker Compose orchestration.
- FastAPI health endpoints.
- Prometheus metrics.
- Grafana monitoring.
- Redis integration.
- Nginx reverse proxy for frontend and backend communication.

---

## Architecture

```text
                  NexusRAG SaaS Platform
                           |
              +------------+------------+
              |                         |
         React Frontend            FastAPI Backend
              |                         |
       +------+------+          +-------+--------+
       |      |      |          |       |        |
      Auth  Billing Workspace  Auth  Connectors  RAG API
       |      |      |          |       |        |
       +------+------+----------+-------+--------+
                           |
                    Organization Layer
                           |
              +------------+------------+
              |                         |
         SQLite Database           Qdrant Vector DB
              |                         |
       Users / Teams             Organization-
       Subscriptions             specific vectors
       Invoices                   |
       Documents                  |
       Audit Logs                 |
                                  |
                         RAG Retrieval Pipeline
                                  |
                    +-------------+-------------+
                    |             |             |
                 Document      Embeddings    Similarity
                 Ingestion     & Chunking      Search
                    |             |             |
                    +-------------+-------------+
                                  |
                           Retrieved Context
                                  |
                           LLM Generation
                                  |
                         Answer + Citations
```

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Vector Database | Qdrant |
| Embeddings | Sentence Transformers |
| LLM Integration | Ollama, Gemma 3, Anthropic, OpenAI-compatible APIs |
| RAG | LangChain-based retrieval components and custom RAG orchestration |
| Authentication | JWT, PBKDF2-HMAC-SHA256 |
| Caching | Redis |
| Deployment | Docker, Docker Compose |
| Web Server | Nginx |
| Monitoring | Prometheus, Grafana |

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 22+
- Docker Desktop
- Docker Compose
- Ollama (optional, for local LLM inference)

### 1. Clone the Repository

```bash
git clone https://github.com/tanisha685/multimodal-RAG-agent.git

cd multimodal-RAG-agent
```

### 2. Configure Environment Variables

Create your environment file:

```bash
cp .env.example .env
```

Configure the required application settings.

For local LLM inference, configure:

```env
LLM_PROVIDER=ollama
LLM_BASE_URL=http://host.docker.internal:11434
LLM_MODEL=gemma3:4b
```

Make sure Ollama is running and the model is available:

```bash
ollama pull gemma3:4b
```

For optional cloud inference, configure the appropriate provider credentials in `.env`.

**Never commit your `.env` file or API keys to GitHub.**

### 3. Launch the Application

Start Docker Desktop and run:

```bash
docker compose -f docker/docker-compose.yml up -d --build
```

This starts the application services, including the frontend, API, Qdrant, Redis, Prometheus, and Grafana.

### 4. Access NexusRAG

| Service | URL |
|---|---|
| Web Application | http://localhost:8080 |
| FastAPI Swagger Docs | http://localhost:8001/docs |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |
| Qdrant Dashboard/API | http://localhost:6335 |

---

## Application Workflow

1. **Create an Organization:** Register a company workspace and establish an isolated organizational environment.
2. **Choose a Subscription:** Select a subscription plan and complete the simulated checkout.
3. **Connect Knowledge Sources:** Approve the required connector scopes or upload individual documents and folders.
4. **Manage Permissions:** Configure document visibility and control whether individual files can be accessed by AI.
5. **Ask Questions:** Interact with the AI assistant using natural-language queries.
6. **Explore Citations:** Inspect retrieved sources and their relevance scores to understand the basis of generated answers.
7. **Manage Your Team:** Invite members, manage access, and review workspace activity.
8. **Monitor Usage:** Explore query history, ingestion activity, and workspace analytics.

---

## Security & Access Control

NexusRAG implements several layers of access control:

- **Tenant Isolation:** Each organization receives a dedicated Qdrant collection.
- **Authentication:** Password hashing and signed JWT authentication.
- **Role-Based Access:** Different permissions for administrators and regular members.
- **Document-Level Permissions:** Retrieval filters enforce document visibility and AI access settings.
- **Access Revocation:** Disabling AI access removes the corresponding vectors from the vector database.
- **Subscription Enforcement:** Protected workspace endpoints require an active subscription.

These controls are designed to prevent unauthorized cross-organization and restricted-document retrieval.

---

## API Overview

The backend exposes RESTful endpoints under `/api/v1`.

| Module | Endpoint | Functionality |
|---|---|---|
| Authentication | `/api/v1/auth` | Organization signup, login, user management |
| Billing | `/api/v1/billing` | Plans, checkout, subscriptions, invoices |
| Connectors | `/api/v1/connectors` | Manage external data sources |
| Documents | `/api/v1/documents` | Upload and manage documents |
| Workspace | `/api/v1/workspace` | RAG chat, analytics, query history |
| Health | `/api/v1/health` | Service health checks |
| Monitoring | `/metrics` | Prometheus metrics |

Interactive API documentation is available at:

http://localhost:8001/docs

---

## Testing & Verification

The following checks have been performed during development:

- Frontend production build using Vite.
- Backend Python syntax validation.
- Authentication and password-hashing unit checks.
- JWT creation, verification, and tamper-rejection checks.
- Deterministic Qdrant point ID validation.
- Organization registration and workspace provisioning.
- Subscription paywall enforcement.
- Simulated checkout and invoice creation.
- Document ingestion and vector indexing.
- RAG question answering with retrieved citations.
- Document access revocation and vector deletion.
- Connector disconnection and vector cleanup.
- DOCX document ingestion, including table extraction.
- Live local LLM inference using Ollama and Gemma 3 (4B).

---

## Future Improvements

Potential areas for further development include:

- Production payment gateway integration with Stripe or Razorpay.
- Real OAuth integrations for external data connectors.
- PostgreSQL migration for production-grade relational persistence.
- Advanced hybrid retrieval combining dense and sparse search.
- Improved document parsing for complex multimodal content.
- Background ingestion workers and asynchronous processing.
- Comprehensive automated integration and security testing.
- Production deployment with HTTPS, secrets management, and distributed infrastructure.

---

## Project Structure

```text
multimodal-rag-agent/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── AuthPage.jsx
│   │   │   ├── BillingView.jsx
│   │   │   ├── ConnectorsView.jsx
│   │   │   ├── ChatView.jsx
│   │   │   └── TeamSettingsView.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   ├── Dockerfile
│   └── package.json
│
├── src/
│   ├── agents/
│   ├── api/
│   │   ├── routes/
│   │   ├── dependencies.py
│   │   └── main.py
│   ├── database/
│   ├── generation/
│   ├── ingestion/
│   ├── retrieval/
│   └── utils/
│
├── docker/
│   └── docker-compose.yml
│
├── tests/
├── scripts/
├── configs/
├── requirements.txt
├── .env.example
└── README.md
```

---

## License

MIT License. See the `LICENSE` file for details.

---

## Author

**Tanisha Srivastava**

GitHub: https://github.com/tanisha685

---

**NexusRAG — Turning organizational knowledge into accessible, permission-aware intelligence.**
