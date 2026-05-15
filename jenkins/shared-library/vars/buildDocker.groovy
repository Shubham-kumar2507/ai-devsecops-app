// ═══════════════════════════════════════════════════════════════
//  Shared Library: buildDocker
//  Builds and pushes Docker images with OCI labels
// ═══════════════════════════════════════════════════════════════

def call(Map config = [:]) {
    def imageName = config.imageName ?: error("imageName is required")
    def context = config.context ?: '.'
    def dockerfile = config.dockerfile ?: 'Dockerfile'
    def tag = config.tag ?: env.BUILD_TAG
    def registry = config.registry ?: env.DOCKER_REGISTRY
    def target = config.target ?: 'production'
    def push = config.push != null ? config.push : true
    def fullImage = "${registry}/${imageName}"

    echo "🐳 Building Docker image: ${fullImage}:${tag}"

    // Build with OCI labels
    sh """
        docker build \
          --target ${target} \
          --tag ${fullImage}:${tag} \
          --tag ${fullImage}:latest \
          --label "org.opencontainers.image.title=${imageName}" \
          --label "org.opencontainers.image.revision=${env.GIT_COMMIT}" \
          --label "org.opencontainers.image.created=\$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
          --label "org.opencontainers.image.source=${env.GIT_URL}" \
          --label "org.opencontainers.image.version=${tag}" \
          -f ${context}/${dockerfile} \
          ${context}
    """

    if (push) {
        echo "📤 Pushing ${fullImage}:${tag}"
        sh """
            docker push ${fullImage}:${tag}
            docker push ${fullImage}:latest
        """
    }

    return "${fullImage}:${tag}"
}
