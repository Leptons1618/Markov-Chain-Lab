export type DiagnosticSeverity = "info" | "warning" | "error"

export interface ToolDiagnostic {
  id: string
  severity: DiagnosticSeverity
  title: string
  message: string
  source: string
  timestamp: string
  details?: string
}

export interface DiagnosticInput {
  severity: DiagnosticSeverity
  title: string
  message: string
  source: string
  details?: string
}

export function createDiagnostic(input: DiagnosticInput): ToolDiagnostic {
  return {
    id: `${input.source}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    ...input,
  }
}

export function normalizeDiagnosticMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  if (typeof error === "string" && error.trim()) {
    return error
  }

  return fallback
}

export function prioritizeDiagnostics(diagnostics: ToolDiagnostic[]): ToolDiagnostic[] {
  const order: Record<DiagnosticSeverity, number> = {
    error: 0,
    warning: 1,
    info: 2,
  }

  return [...diagnostics].sort((left, right) => {
    const severityDelta = order[left.severity] - order[right.severity]
    if (severityDelta !== 0) return severityDelta
    return right.timestamp.localeCompare(left.timestamp)
  })
}