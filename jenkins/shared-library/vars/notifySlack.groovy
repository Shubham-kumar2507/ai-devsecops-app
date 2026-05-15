// ═══════════════════════════════════════════════════════════════
//  Shared Library: notifySlack
//  Sends formatted Slack notifications for build events
// ═══════════════════════════════════════════════════════════════

def call(Map config = [:]) {
    def status = config.status ?: currentBuild.currentResult
    def channel = config.channel ?: '#deployments'
    def message = config.message ?: ''

    def colorMap = [
        'SUCCESS': 'good',
        'FAILURE': 'danger',
        'UNSTABLE': 'warning',
        'ABORTED': '#808080'
    ]

    def emojiMap = [
        'SUCCESS': '✅',
        'FAILURE': '❌',
        'UNSTABLE': '⚠️',
        'ABORTED': '🚫'
    ]

    def color = colorMap[status] ?: '#808080'
    def emoji = emojiMap[status] ?: '📋'

    def defaultMessage = """
        ${emoji} *${status}* — `${env.JOB_NAME}` #${env.BUILD_NUMBER}
        • *Branch:* `${env.GIT_BRANCH_NAME ?: 'unknown'}`
        • *Commit:* `${env.GIT_COMMIT?.take(7) ?: 'unknown'}`
        • *Author:* ${env.GIT_AUTHOR ?: 'unknown'}
        • *Duration:* ${currentBuild.durationString?.replace(' and counting', '')}
        • <${env.BUILD_URL}|View Build> | <${env.BUILD_URL}console|Console>
    """.stripIndent()

    def finalMessage = message ?: defaultMessage

    try {
        slackSend(
            channel: channel,
            color: color,
            message: finalMessage
        )
    } catch (Exception e) {
        echo "⚠️ Slack notification failed: ${e.message}"
    }
}

def deployNotify(Map config = [:]) {
    def environment = config.environment ?: 'staging'
    def version = config.version ?: env.BUILD_TAG

    call(
        status: 'SUCCESS',
        message: """
            🚀 *Deployed to ${environment.toUpperCase()}*
            • *App:* `${env.JOB_NAME}`
            • *Version:* `${version}`
            • *Branch:* `${env.GIT_BRANCH_NAME ?: 'unknown'}`
            • <${env.BUILD_URL}|View Build>
        """.stripIndent()
    )
}
