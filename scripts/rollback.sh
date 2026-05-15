#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
#  Automated Rollback Script
#  Rolls back to previous Helm release on deployment failure
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

RELEASE_NAME="${RELEASE_NAME:-ai-devsecops}"
NAMESPACE="${NAMESPACE:-ai-app}"
REVISION="${REVISION:-}"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

log()  { echo -e "${CYAN}[$(date +'%H:%M:%S')]${NC} $*"; }
ok()   { echo -e "${GREEN}[✓]${NC} $*"; }
warn() { echo -e "${YELLOW}[⚠]${NC} $*"; }
fail() { echo -e "${RED}[✗]${NC} $*"; exit 1; }

echo "═══════════════════════════════════════════"
echo "  Rollback — ${RELEASE_NAME}"
echo "═══════════════════════════════════════════"
echo ""

# ─── Show release history ────────────────────────────────────
log "Release history:"
helm history "${RELEASE_NAME}" --namespace "${NAMESPACE}" --max 5 2>/dev/null || {
    fail "No release found for ${RELEASE_NAME} in ${NAMESPACE}"
}

# ─── Determine rollback target ───────────────────────────────
if [ -n "${REVISION}" ]; then
    log "Rolling back to revision ${REVISION}..."
    helm rollback "${RELEASE_NAME}" "${REVISION}" \
        --namespace "${NAMESPACE}" --wait --timeout 5m
else
    log "Rolling back to previous revision..."
    helm rollback "${RELEASE_NAME}" \
        --namespace "${NAMESPACE}" --wait --timeout 5m
fi

# ─── Verify rollback ─────────────────────────────────────────
log "Verifying rollback..."
kubectl rollout status deployment/backend \
    --namespace "${NAMESPACE}" --timeout=120s
kubectl rollout status deployment/frontend \
    --namespace "${NAMESPACE}" --timeout=120s

echo ""
log "Current pod status:"
kubectl get pods --namespace "${NAMESPACE}" -o wide

echo ""
ok "🔄 Rollback completed successfully!"
warn "Current release status:"
helm status "${RELEASE_NAME}" --namespace "${NAMESPACE}" --show-desc
