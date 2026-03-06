import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import type { StarterTemplate } from "@/features/tools/lib/templates"

interface StarterTemplatesProps {
  templates: StarterTemplate[]
  onApply: (templateId: string) => void
}

export function StarterTemplates({ templates, onApply }: StarterTemplatesProps) {
  if (templates.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Starter Templates</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {templates.map((template) => (
          <div key={template.id} className="rounded-lg border border-border/60 p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{template.name}</p>
                  <Badge variant="outline" className="text-[11px] uppercase">
                    {template.automatonType}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{template.description}</p>
              </div>
              <Button size="sm" onClick={() => onApply(template.id)}>
                Use
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}