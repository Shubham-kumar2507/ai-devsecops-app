// ═══════════════════════════════════════════════════════════════
//  Shared Library: securityScan
//  Trivy container scan + OWASP ZAP DAST scan
// ═══════════════════════════════════════════════════════════════

def trivyScan(Map config = [:]) {
    def image = config.image ?: error("image is required")
    def severity = config.severity ?: 'HIGH,CRITICAL'
    def exitCode = config.exitCode ?: '1'
    def ignoreUnfixed = config.ignoreUnfixed != null ? config.ignoreUnfixed : true

    echo "🔒 Running Trivy scan on: ${image}"

    def ignoreFlag = ignoreUnfixed ? '--ignore-unfixed' : ''

    sh """
        trivy image \
          --severity ${severity} \
          ${ignoreFlag} \
          --exit-code ${exitCode} \
          --format table \
          --output trivy-report-\$(echo ${image} | tr '/:' '-').txt \
          ${image} || true
    """

    // Also generate JSON report for archiving
    sh """
        trivy image \
          --severity ${severity} \
          ${ignoreFlag} \
          --format json \
          --output trivy-report-\$(echo ${image} | tr '/:' '-').json \
          ${image} || true
    """

    archiveArtifacts artifacts: 'trivy-report-*.json', allowEmptyArchive: true
}

def trivyFs(Map config = [:]) {
    def scanPath = config.path ?: '.'
    def scanners = config.scanners ?: 'secret,vuln'

    echo "🔍 Running Trivy filesystem scan on: ${scanPath}"

    sh """
        trivy fs \
          --scanners ${scanners} \
          --severity HIGH,CRITICAL \
          --format table \
          ${scanPath}
    """
}

def zapScan(Map config = [:]) {
    def targetUrl = config.targetUrl ?: error("targetUrl is required")
    def reportDir = config.reportDir ?: 'zap-reports'

    echo "🕷️ Running OWASP ZAP scan against: ${targetUrl}"

    sh """
        mkdir -p ${reportDir}
        zap-api-scan.py \
          -t ${targetUrl} \
          -f openapi \
          -r ${reportDir}/zap-report.html \
          -w ${reportDir}/zap-report.md \
          -J ${reportDir}/zap-report.json \
          -l WARN \
          || true
    """

    publishHTML(target: [
        reportDir: reportDir,
        reportFiles: 'zap-report.html',
        reportName: 'OWASP ZAP Security Report'
    ])

    archiveArtifacts artifacts: "${reportDir}/**", allowEmptyArchive: true
}
