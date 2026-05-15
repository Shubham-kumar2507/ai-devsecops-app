{{/* Generate full name */}}
{{- define "ai-devsecops.fullname" -}}
{{- printf "%s" .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Generate chart labels */}}
{{- define "ai-devsecops.labels" -}}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: ai-devsecops
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version }}
environment: {{ .Values.global.environment }}
{{- end }}

{{/* Backend selector labels */}}
{{- define "ai-devsecops.backend.labels" -}}
app: backend
{{ include "ai-devsecops.labels" . }}
{{- end }}

{{/* Frontend selector labels */}}
{{- define "ai-devsecops.frontend.labels" -}}
app: frontend
{{ include "ai-devsecops.labels" . }}
{{- end }}
