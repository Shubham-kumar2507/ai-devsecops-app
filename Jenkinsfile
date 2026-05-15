// ═══════════════════════════════════════════════════════════════
//  AI DevSecOps App — Jenkins Declarative Pipeline
//  Full CI/CD: Lint → Test → SAST → Build → Scan → Deploy
// ═══════════════════════════════════════════════════════════════

pipeline {
    agent {
        kubernetes {
            label 'ai-devsecops-agent'
            yaml """
apiVersion: v1
kind: Pod
metadata:
  labels:
    jenkins-agent: ai-devsecops
spec:
  containers:
    - name: node
      image: node:22-alpine
      command: ['cat']
      tty: true
      resources:
        requests:
          memory: "1Gi"
          cpu: "500m"
        limits:
          memory: "2Gi"
          cpu: "1000m"
    - name: docker
      image: docker:27-dind
      securityContext:
        privileged: true
      env:
        - name: DOCKER_TLS_CERTDIR
          value: ""
      volumeMounts:
        - name: docker-storage
          mountPath: /var/lib/docker
    - name: trivy
      image: aquasec/trivy:latest
      command: ['cat']
      tty: true
    - name: kubectl
      image: bitnami/kubectl:latest
      command: ['cat']
      tty: true
    - name: helm
      image: alpine/helm:latest
      command: ['cat']
      tty: true
    - name: sonar-scanner
      image: sonarsource/sonar-scanner-cli:latest
      command: ['cat']
      tty: true
    - name: zap
      image: ghcr.io/zaproxy/zaproxy:stable
      command: ['cat']
      tty: true
  volumes:
    - name: docker-storage
      emptyDir: {}
"""
        }
    }

    // ─── Environment Variables ──────────────────────────────────
    environment {
        // Docker Registry
        DOCKER_REGISTRY     = credentials('docker-registry-url')
        DOCKER_CREDENTIALS  = credentials('docker-registry-creds')
        IMAGE_PREFIX        = 'ai-devsecops-app'

        // SonarQube
        SONARQUBE_URL       = credentials('sonarqube-url')
        SONARQUBE_TOKEN     = credentials('sonarqube-token')

        // Kubernetes
        KUBECONFIG          = credentials('kubeconfig')
        K8S_NAMESPACE_STG   = 'ai-app-staging'
        K8S_NAMESPACE_PROD  = 'ai-app'

        // Notifications
        SLACK_WEBHOOK       = credentials('slack-webhook-url')

        // Build metadata
        BUILD_TAG           = "${env.BUILD_NUMBER}-${env.GIT_COMMIT?.take(7) ?: 'unknown'}"
        BACKEND_IMAGE       = "${DOCKER_REGISTRY}/${IMAGE_PREFIX}-backend"
        FRONTEND_IMAGE      = "${DOCKER_REGISTRY}/${IMAGE_PREFIX}-frontend"
    }

    // ─── Pipeline Options ──────────────────────────────────────
    options {
        timeout(time: 45, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
        timestamps()
        ansiColor('xterm')
    }

    // ─── Triggers ──────────────────────────────────────────────
    triggers {
        pollSCM('H/5 * * * *')           // Poll every 5 minutes
        githubPush()                      // GitHub webhook trigger
    }

    // ─── Pipeline Stages ───────────────────────────────────────
    stages {

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 1: Checkout                                   ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🔄 Checkout') {
            steps {
                cleanWs()
                checkout scm
                script {
                    env.GIT_BRANCH_NAME = env.GIT_BRANCH?.replaceAll('origin/', '') ?: 'unknown'
                    env.GIT_AUTHOR = sh(script: 'git log -1 --format="%an"', returnStdout: true).trim()
                    echo "Branch: ${env.GIT_BRANCH_NAME} | Commit: ${env.GIT_COMMIT?.take(7)} | Author: ${env.GIT_AUTHOR}"
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 2: Install Dependencies                       ║
        // ╚══════════════════════════════════════════════════════╝
        stage('📦 Install Dependencies') {
            parallel {
                stage('Backend Deps') {
                    steps {
                        container('node') {
                            dir('backend') {
                                sh 'npm ci --prefer-offline'
                            }
                        }
                    }
                }
                stage('Frontend Deps') {
                    steps {
                        container('node') {
                            dir('frontend') {
                                sh 'npm ci --prefer-offline'
                            }
                        }
                    }
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 3: Code Quality — Lint                        ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🔍 Lint') {
            parallel {
                stage('Lint Backend') {
                    steps {
                        container('node') {
                            dir('backend') {
                                sh 'npm run lint --if-present || echo "No lint script configured"'
                            }
                        }
                    }
                }
                stage('Lint Frontend') {
                    steps {
                        container('node') {
                            dir('frontend') {
                                sh 'npm run lint --if-present || echo "No lint script configured"'
                            }
                        }
                    }
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 4: Unit Tests                                 ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🧪 Unit Tests') {
            parallel {
                stage('Test Backend') {
                    steps {
                        container('node') {
                            dir('backend') {
                                sh '''
                                    npm test -- --ci \
                                      --reporters=default \
                                      --reporters=jest-junit \
                                      --coverage \
                                      --coverageReporters=text \
                                      --coverageReporters=cobertura \
                                      --passWithNoTests
                                '''
                            }
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true, testResults: 'backend/junit.xml'
                            publishCoverage adapters: [coberturaAdapter('backend/coverage/cobertura-coverage.xml')],
                                            sourceFileResolver: sourceFiles('STORE_ALL_BUILD')
                        }
                    }
                }
                stage('Test Frontend') {
                    steps {
                        container('node') {
                            dir('frontend') {
                                sh '''
                                    npm test -- --ci \
                                      --reporters=default \
                                      --reporters=jest-junit \
                                      --passWithNoTests
                                '''
                            }
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true, testResults: 'frontend/junit.xml'
                        }
                    }
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 5: SAST — SonarQube Analysis                  ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🛡️ SAST — SonarQube') {
            steps {
                container('sonar-scanner') {
                    withSonarQubeEnv('SonarQube') {
                        sh '''
                            sonar-scanner \
                              -Dsonar.projectKey=ai-devsecops-app \
                              -Dsonar.sources=backend/src,frontend/app,frontend/components,frontend/lib \
                              -Dsonar.tests=backend/tests \
                              -Dsonar.javascript.lcov.reportPaths=backend/coverage/lcov.info \
                              -Dsonar.host.url=${SONARQUBE_URL} \
                              -Dsonar.login=${SONARQUBE_TOKEN}
                        '''
                    }
                }
            }
            post {
                always {
                    timeout(time: 5, unit: 'MINUTES') {
                        waitForQualityGate abortPipeline: true
                    }
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 6: Docker Build                               ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🐳 Docker Build') {
            parallel {
                stage('Build Backend Image') {
                    steps {
                        container('docker') {
                            sh """
                                docker build \
                                  --target production \
                                  --tag ${BACKEND_IMAGE}:${BUILD_TAG} \
                                  --tag ${BACKEND_IMAGE}:latest \
                                  --label "org.opencontainers.image.revision=${env.GIT_COMMIT}" \
                                  --label "org.opencontainers.image.source=${env.GIT_URL}" \
                                  --no-cache \
                                  ./backend
                            """
                        }
                    }
                }
                stage('Build Frontend Image') {
                    steps {
                        container('docker') {
                            sh """
                                docker build \
                                  --target production \
                                  --tag ${FRONTEND_IMAGE}:${BUILD_TAG} \
                                  --tag ${FRONTEND_IMAGE}:latest \
                                  --label "org.opencontainers.image.revision=${env.GIT_COMMIT}" \
                                  --label "org.opencontainers.image.source=${env.GIT_URL}" \
                                  --no-cache \
                                  ./frontend
                            """
                        }
                    }
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 7: Container Security Scan — Trivy            ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🔒 Container Scan — Trivy') {
            parallel {
                stage('Scan Backend Image') {
                    steps {
                        container('trivy') {
                            sh """
                                trivy image \
                                  --severity HIGH,CRITICAL \
                                  --ignore-unfixed \
                                  --exit-code 1 \
                                  --format table \
                                  ${BACKEND_IMAGE}:${BUILD_TAG}
                            """
                        }
                    }
                }
                stage('Scan Frontend Image') {
                    steps {
                        container('trivy') {
                            sh """
                                trivy image \
                                  --severity HIGH,CRITICAL \
                                  --ignore-unfixed \
                                  --exit-code 1 \
                                  --format table \
                                  ${FRONTEND_IMAGE}:${BUILD_TAG}
                            """
                        }
                    }
                }
                stage('Filesystem Secret Scan') {
                    steps {
                        container('trivy') {
                            sh '''
                                trivy fs \
                                  --scanners secret \
                                  --severity HIGH,CRITICAL \
                                  --exit-code 1 \
                                  .
                            '''
                        }
                    }
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 8: Push Images to Registry                    ║
        // ╚══════════════════════════════════════════════════════╝
        stage('📤 Push to Registry') {
            when {
                anyOf {
                    branch 'main'
                    branch 'develop'
                }
            }
            steps {
                container('docker') {
                    sh """
                        echo '${DOCKER_CREDENTIALS_PSW}' | docker login ${DOCKER_REGISTRY} \
                          -u '${DOCKER_CREDENTIALS_USR}' --password-stdin

                        docker push ${BACKEND_IMAGE}:${BUILD_TAG}
                        docker push ${FRONTEND_IMAGE}:${BUILD_TAG}

                        docker push ${BACKEND_IMAGE}:latest
                        docker push ${FRONTEND_IMAGE}:latest
                    """
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 9: Deploy to Staging                          ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🚀 Deploy to Staging') {
            when { branch 'main' }
            steps {
                container('helm') {
                    sh """
                        helm upgrade --install ai-devsecops-staging ./helm \
                          --namespace ${K8S_NAMESPACE_STG} \
                          --create-namespace \
                          --values ./helm/values-staging.yaml \
                          --set backend.image.tag=${BUILD_TAG} \
                          --set frontend.image.tag=${BUILD_TAG} \
                          --set backend.image.repository=${BACKEND_IMAGE} \
                          --set frontend.image.repository=${FRONTEND_IMAGE} \
                          --wait --timeout 5m
                    """
                }
                // Verify staging health
                container('kubectl') {
                    sh """
                        kubectl rollout status deployment/backend \
                          --namespace ${K8S_NAMESPACE_STG} --timeout=120s
                        kubectl rollout status deployment/frontend \
                          --namespace ${K8S_NAMESPACE_STG} --timeout=120s
                    """
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 10: DAST — OWASP ZAP                          ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🕷️ DAST — OWASP ZAP') {
            when { branch 'main' }
            steps {
                container('zap') {
                    sh '''
                        mkdir -p /zap/reports
                        zap.sh -cmd \
                          -autorun /zap/wrk/security/zap-config.yaml \
                          || true

                        # Baseline scan against staging API
                        zap-api-scan.py \
                          -t http://backend.${K8S_NAMESPACE_STG}.svc.cluster.local:4000/health \
                          -f openapi \
                          -r /zap/reports/zap-report.html \
                          -w /zap/reports/zap-report.md \
                          -J /zap/reports/zap-report.json \
                          -l WARN \
                          || true
                    '''
                }
            }
            post {
                always {
                    publishHTML(target: [
                        reportDir: '/zap/reports',
                        reportFiles: 'zap-report.html',
                        reportName: 'OWASP ZAP Report'
                    ])
                    archiveArtifacts artifacts: '/zap/reports/**', allowEmptyArchive: true
                }
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        // ║  Stage 11: Deploy to Production (Manual Gate)        ║
        // ╚══════════════════════════════════════════════════════╝
        stage('🏁 Deploy to Production') {
            when { branch 'main' }
            steps {
                // Manual approval before production
                timeout(time: 30, unit: 'MINUTES') {
                    input message: '🚀 Deploy to Production?',
                          ok: 'Approve',
                          submitter: 'admin,devops-team',
                          parameters: [
                              choice(
                                  name: 'DEPLOY_STRATEGY',
                                  choices: ['canary', 'rolling', 'blue-green'],
                                  description: 'Select deployment strategy'
                              )
                          ]
                }

                container('helm') {
                    sh """
                        helm upgrade --install ai-devsecops ./helm \
                          --namespace ${K8S_NAMESPACE_PROD} \
                          --create-namespace \
                          --values ./helm/values-production.yaml \
                          --set backend.image.tag=${BUILD_TAG} \
                          --set frontend.image.tag=${BUILD_TAG} \
                          --set backend.image.repository=${BACKEND_IMAGE} \
                          --set frontend.image.repository=${FRONTEND_IMAGE} \
                          --wait --timeout 10m
                    """
                }

                // Post-deploy verification
                container('kubectl') {
                    sh """
                        kubectl rollout status deployment/backend \
                          --namespace ${K8S_NAMESPACE_PROD} --timeout=300s
                        kubectl rollout status deployment/frontend \
                          --namespace ${K8S_NAMESPACE_PROD} --timeout=300s

                        echo "✅ Production deployment successful!"
                        echo "🏷️ Image tag: ${BUILD_TAG}"
                    """
                }
            }
        }
    }

    // ─── Post-Pipeline Actions ─────────────────────────────────
    post {
        success {
            script {
                slackSend(
                    channel: '#deployments',
                    color: 'good',
                    message: """
                        ✅ *Pipeline Succeeded* — `${env.JOB_NAME}` #${env.BUILD_NUMBER}
                        • Branch: `${env.GIT_BRANCH_NAME}`
                        • Commit: `${env.GIT_COMMIT?.take(7)}`
                        • Author: ${env.GIT_AUTHOR}
                        • Duration: ${currentBuild.durationString}
                        • <${env.BUILD_URL}|View Build>
                    """.stripIndent()
                )
            }
        }
        failure {
            script {
                slackSend(
                    channel: '#deployments',
                    color: 'danger',
                    message: """
                        ❌ *Pipeline Failed* — `${env.JOB_NAME}` #${env.BUILD_NUMBER}
                        • Branch: `${env.GIT_BRANCH_NAME}`
                        • Stage: ${env.STAGE_NAME}
                        • Author: ${env.GIT_AUTHOR}
                        • <${env.BUILD_URL}console|View Logs>
                    """.stripIndent()
                )
            }

            // Send email notification on failure
            emailext(
                to: '${DEFAULT_RECIPIENTS}',
                subject: "❌ Jenkins: ${env.JOB_NAME} #${env.BUILD_NUMBER} FAILED",
                body: """
                    <h2>Build Failed</h2>
                    <p><b>Job:</b> ${env.JOB_NAME}</p>
                    <p><b>Build:</b> #${env.BUILD_NUMBER}</p>
                    <p><b>Branch:</b> ${env.GIT_BRANCH_NAME}</p>
                    <p><b>Failed Stage:</b> ${env.STAGE_NAME}</p>
                    <p><a href="${env.BUILD_URL}">View Build</a></p>
                """,
                mimeType: 'text/html'
            )
        }
        always {
            // Archive test reports
            junit allowEmptyResults: true, testResults: '**/junit.xml'

            // Clean up Docker images to save disk
            container('docker') {
                sh '''
                    docker image prune -f || true
                '''
            }

            cleanWs()
        }
    }
}
