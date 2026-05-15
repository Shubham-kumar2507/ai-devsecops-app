# 🤖 AI DevSecOps App

> A production-grade AI-powered chat application with a complete DevSecOps pipeline featuring **dual CI/CD** (Jenkins + GitHub Actions), Kubernetes orchestration, and enterprise security scanning.

![Architecture](https://img.shields.io/badge/Architecture-Microservices-blue)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2015-black)
![Backend](https://img.shields.io/badge/Backend-Node.js%2022-green)
![AI](https://img.shields.io/badge/AI-OpenAI%20%7C%20Gemini-purple)
![CI/CD](https://img.shields.io/badge/CI%2FCD-Jenkins%20%7C%20GitHub%20Actions-orange)
![Security](https://img.shields.io/badge/Security-Trivy%20%7C%20OWASP%20ZAP%20%7C%20SonarQube-red)
![IaC](https://img.shields.io/badge/IaC-Terraform%20%7C%20Ansible%20%7C%20Helm-blueviolet)

## 🏗️ Architecture

```
┌──────────────────────────────── APPLICATION LAYER ────────────────────────────────┐
│                                                                                   │
│  ┌──────────────┐   ┌──────────────┐   ┌────────────────────┐                    │
│  │  Next.js 15   │   │  Node.js 22  │   │  AI Service        │                    │
│  │  Frontend     │──▶│  Backend     │──▶│  OpenAI / Gemini   │                    │
│  │  Chat · Auth  │   │  REST · JWT  │   │  Streaming SSE     │                    │
│  └──────────────┘   └──────┬───────┘   └────────────────────┘                    │
│                            │                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐                     │
│  │PostgreSQL│  │  Redis   │  │  Vault   │  │  Stripe API  │                     │
│  │Users·Chat│  │Cache·Rate│  │ Secrets  │  │  Billing     │                     │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘                     │
└──────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────── CI/CD PIPELINES ─────────────────────────────────────────────┐
│                                                                                   │
│  Jenkins Pipeline (Jenkinsfile):                                                  │
│  Checkout → Install → Lint → Test → SAST(SonarQube) → Docker Build →             │
│  Trivy Scan → Push → Deploy Staging → DAST(ZAP) → Manual Gate → Prod            │
│                                                                                   │
│  GitHub Actions (.github/workflows/):                                             │
│  Lint+Test → Security Scan(Trivy) → CodeQL(SAST) → Docker Build → Canary Deploy │
│                                                                                   │
│  OWASP ZAP Workflow:                                                              │
│  Baseline Scan → API Scan → Report Generation                                    │
└──────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────── INFRASTRUCTURE ──────────────────────────────────────────────┐
│  Kubernetes (Helm)  │  Terraform (AWS)    │  Ansible            │  Monitoring    │
│  Frontend(3 pods)   │  EKS Cluster        │  Jenkins Setup      │  Prometheus    │
│  Backend(HPA 2-10)  │  RDS PostgreSQL     │  Monitoring Setup   │  Grafana       │
│  Canary(10%)        │  ElastiCache Redis  │  Docker Role        │  Loki          │
│  Ingress + TLS      │  VPC + Subnets      │                     │  Alertmanager  │
└──────────────────────────────────────────────────────────────────────────────────┘
```

## ✨ Features

### Fullstack Application
- **AI Chat UI** — Streaming responses via SSE, typing indicators, message history
- **Dual AI Provider** — OpenAI GPT-4o and Google Gemini with config toggle
- **Authentication** — JWT strategy with access + refresh tokens
- **Billing** — Stripe integration with subscription tiers (Free/Pro)
- **Rate Limiting** — Redis-backed, tier-aware (20 req/min free, 100 req/min pro)
- **Token Tracking** — AI token usage per user for billing analytics

### DevSecOps Pipeline
- **Jenkins** — Declarative pipeline with 11 stages, shared libraries, JCasC
- **GitHub Actions** — Parallel CI/CD with security scanning
- **Docker** — Multi-stage builds (~80-150MB production images)
- **Security** — Trivy (CVE), OWASP ZAP (DAST), CodeQL (SAST), SonarQube
- **Kubernetes** — Helm charts, canary releases, HPA auto-scaling, network policies
- **Terraform** — AWS EKS, RDS, ElastiCache infrastructure as code
- **Ansible** — Server provisioning for Jenkins and monitoring
- **Secrets Management** — HashiCorp Vault sidecar injection
- **Monitoring** — Prometheus + Grafana + Loki + Alertmanager

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ | Docker & Docker Compose | Git

### Local Development

```bash
# Clone the repo
git clone https://github.com/Shubham-kumar2507/ai-devsecops-app.git
cd ai-devsecops-app

# Copy environment variables
cp .env.example .env
# Edit .env with your API keys

# Start app services (PostgreSQL, Redis, Backend, Frontend)
docker-compose up --build

# Start with DevOps stack (+ Jenkins + SonarQube)
docker-compose --profile devops up --build
```

### Access Services
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| Health Check | http://localhost:4000/health |
| Jenkins | http://localhost:8080 |
| SonarQube | http://localhost:9000 |

## 📁 Project Structure

```
ai-devsecops-app/
├── frontend/                 # Next.js 15 App
│   ├── app/                  # App Router pages
│   │   ├── chat/             # AI Chat UI with SSE streaming
│   │   ├── auth/             # Login / Register
│   │   └── billing/          # Stripe pricing dashboard
│   ├── components/           # Navbar, Footer, RateLimitBadge
│   ├── lib/                  # API client with JWT refresh
│   └── Dockerfile            # Multi-stage build
├── backend/                  # Node.js Express API
│   ├── src/
│   │   ├── routes/           # auth, chat, billing, health
│   │   ├── middleware/       # JWT auth, rate limiter, error handler
│   │   ├── services/         # AI, Stripe, Vault, token tracker
│   │   ├── utils/            # JWT, Winston logger
│   │   └── config/           # Database, Redis, app config
│   ├── prisma/               # Prisma ORM schema
│   ├── tests/                # Jest unit tests
│   └── Dockerfile            # Multi-stage build
├── jenkins/                  # Jenkins CI/CD Infrastructure
│   ├── Dockerfile            # Custom Jenkins image (Docker, kubectl, Helm, Trivy)
│   ├── plugins.txt           # Plugin manifest (50+ plugins)
│   ├── casc.yaml             # Configuration as Code (JCasC)
│   └── shared-library/       # Reusable pipeline functions
│       └── vars/
│           ├── buildDocker.groovy
│           ├── securityScan.groovy
│           ├── notifySlack.groovy
│           └── deployK8s.groovy
├── helm/                     # Helm Charts
│   ├── Chart.yaml
│   ├── values.yaml           # Default values
│   ├── values-staging.yaml   # Staging overrides
│   ├── values-production.yaml# Production overrides
│   └── templates/            # K8s manifest templates
├── k8s/                      # Raw Kubernetes Manifests
│   ├── backend-deploy.yaml   # Backend + Service
│   ├── frontend-deploy.yaml  # Frontend + Service
│   ├── canary-deploy.yaml    # Canary deployment (10% traffic)
│   ├── backend-hpa.yaml      # HPA (2-10 replicas)
│   ├── ingress.yaml          # Nginx Ingress + TLS
│   ├── network-policy.yaml   # Pod-to-pod restrictions
│   └── postgres/redis-deploy # Database deployments
├── security/                 # Security Configurations
│   ├── zap-config.yaml       # OWASP ZAP automation rules
│   └── trivy-policy.rego     # Custom Trivy OPA policies
├── monitoring/               # Observability Stack
│   ├── prometheus-config.yaml
│   ├── alertmanager-config.yaml
│   ├── grafana-dashboard.json
│   └── loki-config.yaml
├── terraform/                # AWS Infrastructure as Code
│   ├── main.tf               # VPC, EKS, RDS, ElastiCache
│   ├── variables.tf
│   └── outputs.tf
├── ansible/                  # Server Provisioning
│   ├── inventory.yml
│   ├── playbooks/
│   │   ├── setup-jenkins.yml # Jenkins server setup
│   │   └── setup-monitoring.yml
│   └── roles/
│       └── docker/           # Docker installation role
├── scripts/                  # Automation Scripts
│   ├── deploy.sh             # Helm deployment orchestration
│   ├── health-check.sh       # Post-deploy validation
│   └── rollback.sh           # Automated rollback
├── .github/
│   ├── workflows/
│   │   ├── ci-cd.yml         # Main CI/CD pipeline
│   │   └── owasp-zap.yml     # DAST security scan
│   └── dependabot.yml        # Auto dependency updates
├── Jenkinsfile               # Jenkins declarative pipeline
├── docker-compose.yml        # Local dev (app + devops stack)
├── sonar-project.properties  # SonarQube multi-module config
├── Makefile                  # 30+ convenience commands
└── README.md
```

## 🔐 Security Features

| Tool | Type | What it Does |
|------|------|-------------|
| **Trivy** | Container Scan | Scans Docker images for CVEs (CRITICAL/HIGH) |
| **OWASP ZAP** | DAST | API fuzzing — SQL injection, XSS, SSRF detection |
| **CodeQL** | SAST | GitHub static analysis for code vulnerabilities |
| **SonarQube** | Code Quality | Code smells, bugs, coverage, security hotspots |
| **Dependabot** | Dependencies | Auto-updates vulnerable npm/Docker/Actions deps |
| **Vault** | Secrets | Runtime secret injection into K8s pods |
| **Network Policies** | K8s | Restricts pod-to-pod communication |
| **Trivy OPA** | Policy | Custom policies (no root, no critical CVEs) |

## 🔄 Jenkins Pipeline Stages

```
┌──────────┐   ┌──────────┐   ┌──────┐   ┌──────────┐   ┌──────────┐
│ Checkout │──▶│ Install  │──▶│ Lint │──▶│  Tests   │──▶│  SAST    │
│          │   │  Deps    │   │      │   │ (Jest)   │   │(SonarQube│
└──────────┘   └──────────┘   └──────┘   └──────────┘   └──────────┘
                                                              │
┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐    ▼
│  Prod    │◀──│  DAST    │◀──│ Staging  │◀──│  Push    │◀──┌──────────┐
│ (Manual  │   │ (ZAP)   │   │ Deploy   │   │ Registry │   │  Docker  │
│  Gate)   │   │          │   │ (Helm)   │   │          │   │  Build + │
└──────────┘   └──────────┘   └──────────┘   └──────────┘   │  Trivy  │
                                                              └──────────┘
```

## 📊 Monitoring

- **Prometheus** — Scrapes metrics from all pods (HTTP rate, latency, errors)
- **Grafana** — Dashboards for API performance and AI token usage
- **Loki** — Centralized log aggregation with label-based querying
- **Alertmanager** — Slack/PagerDuty alerts on anomalies

## ⚡ Make Commands

```bash
make dev              # Start app with Docker Compose
make dev-devops       # Start app + Jenkins + SonarQube
make test             # Run all tests
make security-scan    # Trivy container scan
make helm-lint        # Validate Helm charts
make helm-deploy-staging  # Deploy to staging via Helm
make deploy           # Run deployment script
make rollback         # Rollback to previous release
make ansible-jenkins  # Provision Jenkins server
make ansible-monitoring # Provision monitoring stack
```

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
