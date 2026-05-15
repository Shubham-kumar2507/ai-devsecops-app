# ═══════════════════════════════════════════════════════════════
#  Trivy Custom OPA Policy
#  Enforces security standards on container images
# ═══════════════════════════════════════════════════════════════

package trivy

import data.lib.trivy

default ignore = false

# ─── Deny Critical CVEs ─────────────────────────────────────
deny[msg] {
    vuln := input.Results[_].Vulnerabilities[_]
    vuln.Severity == "CRITICAL"
    msg := sprintf("Critical CVE found: %s in %s (%s)", [vuln.VulnerabilityID, vuln.PkgName, vuln.InstalledVersion])
}

# ─── Warn on High CVEs ──────────────────────────────────────
warn[msg] {
    vuln := input.Results[_].Vulnerabilities[_]
    vuln.Severity == "HIGH"
    msg := sprintf("High CVE found: %s in %s (%s)", [vuln.VulnerabilityID, vuln.PkgName, vuln.InstalledVersion])
}

# ─── Deny containers running as root ────────────────────────
deny[msg] {
    input.Results[_].Misconfigurations[_].ID == "DS002"
    msg := "Container must not run as root user"
}

# ─── Deny if no HEALTHCHECK ─────────────────────────────────
warn[msg] {
    input.Results[_].Misconfigurations[_].ID == "DS026"
    msg := "Dockerfile should include a HEALTHCHECK instruction"
}

# ─── Deny secrets in image ──────────────────────────────────
deny[msg] {
    secret := input.Results[_].Secrets[_]
    msg := sprintf("Secret found in image: %s at %s", [secret.Category, secret.Match])
}

# ─── Deny images without version pinning ────────────────────
warn[msg] {
    input.Results[_].Misconfigurations[_].ID == "DS001"
    msg := "Base image should use a specific version tag, not 'latest'"
}
