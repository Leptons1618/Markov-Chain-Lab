import { AlertCircle, AlertTriangle, Info, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import type { ToolDiagnostic } from "@/features/tools/lib/diagnostics"

interface ToolsDiagnosticsPanelProps {
  diagnostics: ToolDiagnostic[]
  onDismiss: (diagnosticId: string) => void
  onClear: () => void
}

function getSeverityIcon(severity: ToolDiagnostic["severity"]) {
  if (severity === "error") return AlertCircle
  if (severity === "warning") return AlertTriangle
  return Info
}

function getSeverityLabel(severity: ToolDiagnostic["severity"]) {
  if (severity === "error") return "Error"
  if (severity === "warning") return "Warning"
  return "Info"
}

export function ToolsDiagnosticsPanel({ diagnostics, onDismiss, onClear }: ToolsDiagnosticsPanelProps) {
  if (diagnostics.length === 0) {
    return null
  }

  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">Diagnostics</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClear}>
            Clear all
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {diagnostics.map((diagnostic) => {
          const Icon = getSeverityIcon(diagnostic.severity)

          return (
            <div key={diagnostic.id} className="rounded-lg border border-border/60 bg-background/80 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0" />
                    <p className="text-sm font-medium">{diagnostic.title}</p>
                    <Badge variant="outline" className="text-[11px]">
                      {getSeverityLabel(diagnostic.severity)}
                    </Badge>
                    <Badge variant="secondary" className="text-[11px]">
                      {diagnostic.source}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{diagnostic.message}</p>
                  {diagnostic.details ? <p className="text-xs text-muted-foreground/80">{diagnostic.details}</p> : null}
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => onDismiss(diagnostic.id)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}