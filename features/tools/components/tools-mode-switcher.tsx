import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import type { ToolMode } from "@/features/tools/lib/behavior"
import { getToolModeDefinition } from "@/features/tools/lib/behavior"

interface ToolsModeSwitcherProps {
  mode: ToolMode
  onModeChange: (mode: ToolMode) => void
  compact?: boolean
}

const MODES: ToolMode[] = ["learn", "workbench", "validate"]

export function ToolsModeSwitcher({ mode, onModeChange, compact = false }: ToolsModeSwitcherProps) {
  const selectedMode = getToolModeDefinition(mode)

  if (compact) {
    return (
      <div className="rounded-2xl border border-border/60 bg-muted/25 p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Mode</p>
            <p className="text-sm font-medium">{selectedMode.label}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-1.5">
            {selectedMode.highlights.slice(0, 2).map((highlight) => (
              <Badge key={highlight} variant="secondary" className="text-[10px]">
                {highlight}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {MODES.map((candidate) => {
            const definition = getToolModeDefinition(candidate)
            const active = candidate === mode

            return (
              <Button
                key={candidate}
                type="button"
                variant={active ? "default" : "ghost"}
                className="h-auto min-h-16 flex-col items-start gap-1 rounded-xl px-2.5 py-2.5 text-left"
                onClick={() => onModeChange(candidate)}
              >
                <span className="text-xs font-semibold uppercase tracking-wide">{definition.label}</span>
                <span className="line-clamp-2 text-[11px] opacity-80 whitespace-normal">{definition.description}</span>
              </Button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Workspace Mode</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {MODES.map((candidate) => {
            const definition = getToolModeDefinition(candidate)
            const active = candidate === mode

            return (
              <Button
                key={candidate}
                type="button"
                variant={active ? "default" : "outline"}
                className="h-auto flex-col items-start gap-1 px-3 py-3 text-left"
                onClick={() => onModeChange(candidate)}
              >
                <span>{definition.label}</span>
                <span className="text-xs opacity-80 whitespace-normal">{definition.description}</span>
              </Button>
            )
          })}
        </div>

        <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
          <p className="text-sm font-medium">{selectedMode.label}</p>
          <p className="mt-1 text-xs text-muted-foreground">{selectedMode.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedMode.highlights.map((highlight) => (
              <Badge key={highlight} variant="secondary" className="text-[11px]">
                {highlight}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}