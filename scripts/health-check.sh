#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
#  Post-Deployment Health Check Script
#  Validates backend and frontend are responding correctly
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

NAMESPACE="${NAMESPACE:-ai-app}"
RETRIES="${RETRIES:-5}"
RETRY_DELAY="${RETRY_DELAY:-10}"

RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
NC='\033[0m'

log()  { echo -e "${CYAN}[$(date +'%H:%M:%S')]${NC} $*"; }
ok()   { echo -e "${GREEN}[✓]${NC} $*"; }
fail() { echo -e "${RED}[✗]${NC} $*"; }

FAILED=0

# ─── Check endpoint via kubectl port-forward ─────────────────
check_endpoint() {
    local service=$1
    local port=$2
    local path=$3
    local expected_code=${4:-200}

    log "Checking ${service}:${port}${path}..."

    for i in $(seq 1 "${RETRIES}"); do
        # Use kubectl exec to curl from inside the cluster
        STATUS=$(kubectl exec -n "${NAMESPACE}" \
            "$(kubectl get pod -n "${NAMESPACE}" -l app="${service}" -o jsonpath='{.items[0].metadata.name}' 2>/dev/null)" \
            -- wget -q -O /dev/null -S "http://localhost:${port}${path}" 2>&1 \
            | grep "HTTP/" | awk '{print $2}' | tail -1) || STATUS="000"

        if [ "${STATUS}" = "${expected_code}" ]; then
            ok "${service}${path} → HTTP ${STATUS}"
            return 0
        fi

        log "  Attempt ${i}/${RETRIES} — got HTTP ${STATUS}, retrying in ${RETRY_DELAY}s..."
        sleep "${RETRY_DELAY}"
    done

    fail "${service}${path} → HTTP ${STATUS} (expected ${expected_code})"
    FAILED=$((FAILED + 1))
    return 1
}

# ─── Check pod readiness ─────────────────────────────────────
check_pods() {
    local app=$1
    log "Checking ${app} pod readiness..."

    READY=$(kubectl get pods -n "${NAMESPACE}" -l "app=${app}" \
        -o jsonpath='{.items[*].status.conditions[?(@.type=="Ready")].status}' 2>/dev/null)

    for status in ${READY}; do
        if [ "${status}" != "True" ]; then
            fail "${app} — not all pods are ready"
            FAILED=$((FAILED + 1))
            return 1
        fi
    done

    RUNNING=$(kubectl get pods -n "${NAMESPACE}" -l "app=${app}" \
        --field-selector=status.phase=Running --no-headers 2>/dev/null | wc -l)

    ok "${app} — ${RUNNING} pod(s) running and ready"
}

# ─── Main ────────────────────────────────────────────────────
echo "═══════════════════════════════════════════"
echo "  Health Check — ${NAMESPACE}"
echo "═══════════════════════════════════════════"
echo ""

check_pods "backend"
check_pods "frontend"
check_endpoint "backend" "4000" "/health" "200"
check_endpoint "backend" "4000" "/health/ready" "200"
check_endpoint "frontend" "3000" "/" "200"

echo ""
if [ "${FAILED}" -gt 0 ]; then
    fail "${FAILED} health check(s) failed!"
    exit 1
else
    ok "All health checks passed!"
    exit 0
fi
