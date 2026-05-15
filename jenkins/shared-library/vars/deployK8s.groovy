// ═══════════════════════════════════════════════════════════════
//  Shared Library: deployK8s
//  Helm-based Kubernetes deployment with rollback support
// ═══════════════════════════════════════════════════════════════

def call(Map config = [:]) {
    def releaseName = config.releaseName ?: 'ai-devsecops'
    def chartPath = config.chartPath ?: './helm'
    def namespace = config.namespace ?: 'ai-app'
    def valuesFile = config.valuesFile ?: './helm/values.yaml'
    def imageTag = config.imageTag ?: env.BUILD_TAG
    def backendImage = config.backendImage ?: env.BACKEND_IMAGE
    def frontendImage = config.frontendImage ?: env.FRONTEND_IMAGE
    def timeout = config.timeout ?: '5m'
    def wait = config.wait != null ? config.wait : true

    echo "🚀 Deploying to namespace: ${namespace} with tag: ${imageTag}"

    def waitFlag = wait ? '--wait' : ''

    sh """
        helm upgrade --install ${releaseName} ${chartPath} \
          --namespace ${namespace} \
          --create-namespace \
          --values ${valuesFile} \
          --set backend.image.repository=${backendImage} \
          --set backend.image.tag=${imageTag} \
          --set frontend.image.repository=${frontendImage} \
          --set frontend.image.tag=${imageTag} \
          ${waitFlag} \
          --timeout ${timeout}
    """

    // Verify rollout
    verifyDeployment(namespace: namespace)
}

def verifyDeployment(Map config = [:]) {
    def namespace = config.namespace ?: 'ai-app'
    def timeoutSec = config.timeout ?: '120s'

    echo "🔍 Verifying deployment in namespace: ${namespace}"

    sh """
        kubectl rollout status deployment/backend \
          --namespace ${namespace} --timeout=${timeoutSec}
        kubectl rollout status deployment/frontend \
          --namespace ${namespace} --timeout=${timeoutSec}

        echo ""
        echo "═══ Pod Status ═══"
        kubectl get pods --namespace ${namespace} -o wide
        echo ""
        echo "═══ Services ═══"
        kubectl get svc --namespace ${namespace}
    """
}

def rollback(Map config = [:]) {
    def releaseName = config.releaseName ?: 'ai-devsecops'
    def namespace = config.namespace ?: 'ai-app'

    echo "⏮️ Rolling back ${releaseName} in ${namespace}"

    sh """
        helm rollback ${releaseName} --namespace ${namespace} --wait
        kubectl rollout status deployment/backend \
          --namespace ${namespace} --timeout=120s
        kubectl rollout status deployment/frontend \
          --namespace ${namespace} --timeout=120s
    """
}
