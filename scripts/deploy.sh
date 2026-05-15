#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
#  Deployment Orchestration Script
#  Used by Jenkins pipeline and manual deployments
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

# ─── Configuration ───────────────────────────────────────────
RELEASE_NAME="${RELEASE_NAME:-ai-devsecops}"
CHART_PATH="${CHART_PATH:-./helm}"
NAMESPACE="${NAMESPACE:-ai-app}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
BACKEND_IMAGE="${BACKEND_IMAGE:-ghcr.io/shubham-kumar2507/ai-devsecops-app-backend}"
FRONTEND_IMAGE="${FRONTEND_IMAGE:-ghcr.io/shubham-kumar2507/ai-devsecops-app-frontend}"
VALUES_FILE="${VALUES_FILE:-./helm/values.yaml}"
DEPLOY_STRATEGY="${DEPLOY_STRATEGY:-rolling}"
TIMEOUT="${TIMEOUT:-5m}"

# ─── Colors ──────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

log()  { echo -e "${CYAN}[$(date +'%H:%M:%S')]${NC} $*"; }
ok()   { echo -e "${GREEN}[✓]${NC} $*"; }
warn() { echo -e "${YELLOW}[⚠]${NC} $*"; }
fail() { echo -e "${RED}[✗]${NC} $*"; exit 1; }

# ─── Pre-flight Checks ──────────────────────────────────────
preflight() {
    log "Running pre-flight checks..."

    command -v helm >/dev/null 2>&1 || fail "helm not found"
    command -v kubectl >/dev/null 2>&1 || fail "kubectl not found"

    kubectl cluster-info >/dev/null 2>&1 || fail "Cannot connect to Kubernetes cluster"
    ok "Pre-flight checks passed"
}

# ─── Deploy with Helm ────────────────────────────────────────
deploy() {
    log "Deploying ${RELEASE_NAME} to ${NAMESPACE} (strategy: ${DEPLOY_STRATEGY})"
    log "Backend:  ${BACKEND_IMAGE}:${IMAGE_TAG}"
    log "Frontend: ${FRONTEND_IMAGE}:${IMAGE_TAG}"

    helm upgrade --install "${RELEASE_NAME}" "${CHART_PATH}" \
        --namespace "${NAMESPACE}" \
        --create-namespace \
        --values "${VALUES_FILE}" \
        --set backend.image.repository="${BACKEND_IMAGE}" \
        --set backend.image.tag="${IMAGE_TAG}" \
        --set frontend.image.repository="${FRONTEND_IMAGE}" \
        --set frontend.image.tag="${IMAGE_TAG}" \
        --wait \
        --timeout "${TIMEOUT}"

    ok "Helm deployment completed"
}

# ─── Verify Deployment ───────────────────────────────────────
verify() {
    log "Verifying deployment..."

    kubectl rollout status deployment/backend \
        --namespace "${NAMESPACE}" --timeout=120s
    kubectl rollout status deployment/frontend \
        --namespace "${NAMESPACE}" --timeout=120s

    echo ""
    log "Pod Status:"
    kubectl get pods --namespace "${NAMESPACE}" -o wide
    echo ""
    log "Services:"
    kubectl get svc --namespace "${NAMESPACE}"

    ok "Deployment verification passed"
}

# ─── Health Check ────────────────────────────────────────────
health_check() {
    log "Running health checks..."
    bash "$(dirname "$0")/health-check.sh" || {
        warn "Health check failed — initiating rollback"
        bash "$(dirname "$0")/rollback.sh"
        fail "Deployment rolled back due to health check failure"
    }
    ok "All health checks passed"
}

# ─── Main ────────────────────────────────────────────────────
main() {
    echo "═══════════════════════════════════════════"
    echo "  AI DevSecOps — Deployment Script"
    echo "═══════════════════════════════════════════"
    echo ""

    preflight
    deploy
    verify
    health_check

    echo ""
    ok "🚀 Deployment successful!"
    log "Release: ${RELEASE_NAME} | Namespace: ${NAMESPACE} | Tag: ${IMAGE_TAG}"
}

main "$@"
