# 🤖 AI DevSecOps App

> A production-grade AI-powered chat application with a full DevSecOps pipeline.

![Architecture](https://img.shields.io/badge/Architecture-Microservices-blue)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2015-black)
![Backend](https://img.shields.io/badge/Backend-Node.js%2022-green)
![AI](https://img.shields.io/badge/AI-OpenAI%20%7C%20Gemini-purple)
![DevOps](https://img.shields.io/badge/DevOps-Docker%20%7C%20K8s%20%7C%20GitHub%20Actions-orange)
![Security](https://img.shields.io/badge/Security-Trivy%20%7C%20OWASP%20ZAP-red)

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER LAYER                               │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │  Next.js      │  │  Node.js     │  │  AI Service        │    │
│  │  Frontend     │──│  Backend     │──│  OpenAI / Gemini   │    │
│  │  Chat · Auth  │  │  REST · JWT  │  │  Streaming SSE     │    │
│  └──────────────┘  └──────┬───────┘  └────────────────────┘    │
│                           │                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │PostgreSQL│  │  Redis   │  │  Vault   │  │  Stripe API  │   │
│  │Users·Chat│  │Cache·Rate│  │ Secrets  │  │  Billing     │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────── CI/CD Pipeline ──────────────────────────────┐
│  Code Push → Lint+Test → Security Scan → Docker Build → K8s    │
│              Jest·ESLint  Trivy·OWASP    Multi-stage   Canary   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────── Kubernetes Cluster ──────────────────────────┐
│  Frontend(3) │ Backend(HPA) │ Canary(10%) │ Ingress │ Monitor  │
└─────────────────────────────────────────────────────────────────┘
```

## ✨ Features

### Fullstack Application
- **AI Chat UI** — Streaming responses via SSE, typing indicators, message history
- **Dual AI Provider** — OpenAI GPT-4o and Google Gemini with config toggle
- **Authentication** — NextAuth.js with JWT strategy, refresh tokens
- **Billing** — Stripe integration with subscription tiers (Free/Pro)
- **Rate Limiting** — Redis-backed, tier-aware (20 req/min free, 100 req/min pro)
- **Token Tracking** — AI token usage per user for billing

### DevSecOps Pipeline
- **Docker** — Multi-stage builds (~80-150MB production images)
- **GitHub Actions** — Lint → Test → Security Scan → Build → Deploy
- **Security Scanning** — Trivy (CVE), OWASP ZAP (DAST), CodeQL (SAST)
- **Kubernetes** — Canary releases, HPA auto-scaling, network policies
- **Secrets Management** — HashiCorp Vault sidecar injection
- **Monitoring** — Prometheus + Grafana + Loki + Alertmanager

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- Git

### Local Development

```bash
# Clone the repo
git clone https://github.com/Shubham-kumar2507/ai-devsecops-app.git
cd ai-devsecops-app

# Copy environment variables
cp .env.example .env
# Edit .env with your API keys

# Start all services with Docker Compose
docker-compose up --build

# Or run individually:
cd frontend && npm install && npm run dev
cd backend && npm install && npm run dev
```

### Access the App
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **API Docs**: http://localhost:4000/health

## 📁 Project Structure

```
ai-devsecops-app/
├── frontend/                 # Next.js 15 App
│   ├── app/                  # App Router pages
│   │   ├── chat/             # AI Chat UI
│   │   ├── auth/             # Login / Register
│   │   ├── billing/          # Stripe dashboard
│   │   └── api/              # API routes
│   ├── components/           # Shared components
│   ├── lib/                  # Utilities
│   └── Dockerfile            # Multi-stage build
├── backend/                  # Node.js Express API
│   ├── src/
│   │   ├── routes/           # auth, chat, billing, health
│   │   ├── middleware/       # JWT, rate limiter, error handler
│   │   ├── services/         # AI, Stripe, Vault, token tracker
│   │   ├── utils/            # JWT, logger
│   │   └── config/           # Database, Redis, app config
│   ├── prisma/               # Prisma ORM schema
│   ├── tests/                # Jest tests
│   └── Dockerfile            # Multi-stage build
├── k8s/                      # Kubernetes manifests
├── monitoring/               # Prometheus, Grafana, Loki
├── terraform/                # AWS IaC (optional)
├── .github/workflows/        # CI/CD pipelines
├── docker-compose.yml        # Local dev stack
└── Makefile                  # Convenience commands
```

## 🔐 Security Features

| Tool | Type | What it Does |
|------|------|-------------|
| Trivy | Container Scanning | Scans Docker images for CVEs |
| OWASP ZAP | DAST | API fuzzing and vulnerability detection |
| CodeQL | SAST | Static analysis for code vulnerabilities |
| Dependabot | Dependency | Auto-updates vulnerable dependencies |
| Vault | Secrets | Runtime secret injection into K8s pods |
| Network Policies | K8s | Restricts pod-to-pod communication |

## 📊 Monitoring

- **Prometheus** — Scrapes metrics from all pods
- **Grafana** — Dashboards for API latency, error rates, AI token usage
- **Loki** — Centralized log aggregation
- **Alertmanager** — Slack/PagerDuty alerts on anomalies

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open a Pull Request

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

Built with ❤️ by [Shubham Kumar](https://github.com/Shubham-kumar2507)
