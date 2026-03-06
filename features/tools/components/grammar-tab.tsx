"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TabsContent } from "@/components/ui/tabs"
import { GrammarDisplay } from "@/components/grammar-display"
import { GrammarEditor } from "@/components/grammar-editor"
import type { AutomatonType } from "@/core/domain/types"
import type { Grammar } from "@/lib/grammar"

interface GrammarTabProps {
  grammar: Grammar | null
  automatonType: AutomatonType
  hasStates: boolean
  onConvertToChain: (grammar: Grammar) => void
}

export function GrammarTab({ grammar, automatonType, hasStates, onConvertToChain }: GrammarTabProps) {
  return (
    <TabsContent value="grammar" className="mt-3 space-y-3">
      <Card className="border-border/60 bg-background/80">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Grammar Workspace</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Draft production rules, convert them into a chain, and compare the generated grammar against the current automaton.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Compose</p>
              <p className="mt-1 text-sm font-medium">Edit rules directly</p>
              <p className="mt-1 text-xs text-muted-foreground">Use the editor below to refine productions before converting.</p>
            </div>
            <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Convert</p>
              <p className="mt-1 text-sm font-medium">Send grammar to canvas</p>
              <p className="mt-1 text-xs text-muted-foreground">Generated states are centered automatically inside the workspace.</p>
            </div>
            <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Compare</p>
              <p className="mt-1 text-sm font-medium">Validate current structure</p>
              <p className="mt-1 text-xs text-muted-foreground">Review the derived grammar alongside the automaton beneath the editor.</p>
            </div>
          </div>

          <GrammarEditor initialGrammar={grammar} onConvertToChain={onConvertToChain} />
        </CardContent>
      </Card>

      {grammar && hasStates && (
        <Card className="border-border/60 bg-background/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Generated Grammar</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Grammar automatically generated from your automaton. Edit above to convert back to chain.
            </p>
          </CardHeader>
          <CardContent>
            <GrammarDisplay grammar={grammar} automatonType={automatonType} />
          </CardContent>
        </Card>
      )}
    </TabsContent>
  )
}
