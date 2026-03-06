"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { TabsContent } from "@/components/ui/tabs"
import type { AutomatonType, MarkovChain } from "@/core/domain/types"
import type { ToolsConvergenceAnalysis, ToolsLanguageAnalysis } from "@/features/tools/hooks/use-tools-analysis"

interface AnalyzeTabProps {
  chain: MarkovChain
  automatonType: AutomatonType
  transitionMatrix: number[][]
  convergenceAnalysis: ToolsConvergenceAnalysis | null
  languageAnalysis: ToolsLanguageAnalysis | null
}

export function AnalyzeTab({
  chain,
  automatonType,
  transitionMatrix,
  convergenceAnalysis,
  languageAnalysis,
}: AnalyzeTabProps) {
  return (
    <TabsContent value="analyze" className="mt-3 space-y-3">
      <Card className="border-border/60 bg-background/80">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Transition Matrix</CardTitle>
        </CardHeader>
        <CardContent>
          {transitionMatrix.length > 0 ? (
            <div className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">States</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">{chain.states.length}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Rows and columns stay aligned to your current graph.</p>
                </div>
                <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Transitions</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">{chain.transitions.length}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Spot sparse vs dense behavior before running simulations.</p>
                </div>
                <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Reading hint</p>
                  <p className="mt-1 text-sm font-medium">Darker cells mean stronger flow</p>
                  <p className="mt-1 text-xs text-muted-foreground">Use the matrix to catch dead states or unexpected branching quickly.</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-border/50">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="border border-border bg-muted/50 p-2"></th>
                    {chain.states.map((state) => (
                      <th key={state.id} className="border border-border bg-muted/50 p-2 font-semibold">
                        {state.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chain.states.map((state, rowIndex) => (
                    <tr key={state.id} className="transition-colors hover:bg-muted/30">
                      <th className="border border-border bg-muted/50 p-2 font-semibold">{state.name}</th>
                      {transitionMatrix[rowIndex].map((probability, columnIndex) => {
                        const intensity = probability > 0 ? Math.max(0.15, probability) : 0
                        const backgroundColor = probability > 0 ? `rgba(5, 150, 105, ${intensity})` : "transparent"
                        return (
                          <td
                            key={columnIndex}
                            className="border border-border p-2 text-center font-medium transition-all duration-200 hover:scale-105"
                            style={{ backgroundColor }}
                          >
                            {probability > 0 ? probability.toFixed(2) : "—"}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <div className="h-4 w-4 rounded" style={{ backgroundColor: "rgba(5, 150, 105, 0.2)" }} />
                  <span>Low</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="h-4 w-4 rounded" style={{ backgroundColor: "rgba(5, 150, 105, 0.6)" }} />
                  <span>Medium</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="h-4 w-4 rounded" style={{ backgroundColor: "rgba(5, 150, 105, 1)" }} />
                  <span>High</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Add states and transitions to see matrix</p>
          )}
        </CardContent>
      </Card>

      {chain.states.length > 0 && (
        <Card className="border-border/60 bg-background/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Chain Properties</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border/50 bg-muted/30 p-3 transition-all hover:bg-muted/50">
                <div className="text-2xl font-bold text-primary">{chain.states.length}</div>
                <div className="text-xs text-muted-foreground">Total States</div>
              </div>
              <div className="rounded-xl border border-border/50 bg-muted/30 p-3 transition-all hover:bg-muted/50">
                <div className="text-2xl font-bold text-primary">{chain.transitions.length}</div>
                <div className="text-xs text-muted-foreground">Transitions</div>
              </div>
            </div>

            <div className="space-y-2 border-t pt-3">
              <Label className="text-xs text-muted-foreground">Outgoing Transitions per State</Label>
              {chain.states.map((state) => {
                const outgoing = chain.transitions.filter((transition) => transition.from === state.id).length
                if (automatonType === "markov") {
                  const totalProbability = chain.transitions
                    .filter((transition) => transition.from === state.id)
                    .reduce((sum, transition) => sum + transition.probability, 0)
                  const isValid = Math.abs(totalProbability - 1.0) < 0.01 || outgoing === 0

                  return (
                    <div key={state.id} className="flex items-center justify-between text-sm">
                      <span className="font-medium">{state.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant={isValid ? "secondary" : "destructive"} className="text-xs">
                          {outgoing} ({totalProbability.toFixed(2)})
                        </Badge>
                        {!isValid && <span className="text-xs text-destructive">⚠ Invalid</span>}
                      </div>
                    </div>
                  )
                }

                return (
                  <div key={state.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium">{state.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {outgoing} transition{outgoing !== 1 ? "s" : ""}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {convergenceAnalysis && chain.states.length > 0 && automatonType === "markov" && (
        <Card className="border-border/60 bg-background/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Convergence Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Stationary Distribution</span>
                <Badge variant={convergenceAnalysis.converged ? "default" : "secondary"}>
                  {convergenceAnalysis.converged ? "Converged" : "Not Converged"}
                </Badge>
              </div>
              <div className="space-y-2">
                {chain.states.map((state, index) => {
                  const probability = convergenceAnalysis.stationaryDistribution[index] || 0
                  return (
                    <div key={state.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium">{state.name}</span>
                        <span className="text-muted-foreground">{(probability * 100).toFixed(2)}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div className="h-full bg-primary transition-all duration-300" style={{ width: `${probability * 100}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2 border-t pt-3">
              <Label className="text-xs text-muted-foreground">Chain Properties</Label>
              <div className="flex flex-wrap gap-2">
                <Badge variant={convergenceAnalysis.chainProperties.isErgodic ? "default" : "secondary"}>
                  {convergenceAnalysis.chainProperties.isErgodic ? "Ergodic" : "Not Ergodic"}
                </Badge>
                <Badge variant={convergenceAnalysis.chainProperties.isIrreducible ? "default" : "secondary"}>
                  {convergenceAnalysis.chainProperties.isIrreducible ? "Irreducible" : "Reducible"}
                </Badge>
                <Badge variant={convergenceAnalysis.chainProperties.isAperiodic ? "default" : "secondary"}>
                  {convergenceAnalysis.chainProperties.isAperiodic ? "Aperiodic" : "Periodic"}
                </Badge>
                {convergenceAnalysis.chainProperties.hasAbsorbingStates && (
                  <Badge variant="destructive">Has Absorbing States</Badge>
                )}
              </div>
            </div>

            {convergenceAnalysis.convergenceRate !== undefined && (
              <div className="border-t pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Convergence Factor (Approx.):</span>
                  <span className="font-medium">{convergenceAnalysis.convergenceRate.toFixed(4)}</span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Heuristic estimate from empirical contraction during power iteration (not exact spectral gap).
                </p>
              </div>
            )}

            <div className="border-t pt-3 text-xs text-muted-foreground">Iterations: {convergenceAnalysis.iterations}</div>
          </CardContent>
        </Card>
      )}

      {(automatonType === "dfa" || automatonType === "nfa") && (
        languageAnalysis ? (
          <Card className="border-border/60 bg-background/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Language Recognition</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Analyze what language (set of strings) your automaton recognizes. Add transition labels (a-z, 0-9) and mark final states to define your language.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-medium">Language Type:</Label>
                  <Badge variant="default">{languageAnalysis.languageType.toUpperCase()}</Badge>
                </div>
                {languageAnalysis.regularExpression && (
                  <div className="rounded-md bg-muted p-2 font-mono text-sm">{languageAnalysis.regularExpression}</div>
                )}
                {languageAnalysis.description && (
                  <p className="text-xs text-muted-foreground">{languageAnalysis.description}</p>
                )}
              </div>

              <div className="space-y-2 border-t pt-3">
                <Label className="text-xs text-muted-foreground">Language Properties</Label>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span>Finite:</span>
                    <Badge variant={languageAnalysis.properties.isFinite ? "default" : "secondary"}>
                      {languageAnalysis.properties.isFinite ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Empty:</span>
                    <Badge variant={languageAnalysis.properties.isEmpty ? "destructive" : "secondary"}>
                      {languageAnalysis.properties.isEmpty ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Universal:</span>
                    <Badge variant={languageAnalysis.properties.isUniversal ? "default" : "secondary"}>
                      {languageAnalysis.properties.isUniversal ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
              </div>

              {languageAnalysis.properties.alphabet.length > 0 && (
                <div className="border-t pt-3">
                  <Label className="mb-2 block text-xs text-muted-foreground">Alphabet</Label>
                  <div className="flex flex-wrap gap-1">
                    {languageAnalysis.properties.alphabet.map((character) => (
                      <Badge key={character} variant="outline" className="text-xs">
                        {character}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {languageAnalysis.acceptedExamples.length > 0 && (
                <div className="border-t pt-3">
                  <Label className="mb-2 block text-xs text-muted-foreground">Accepted Examples</Label>
                  <div className="flex flex-wrap gap-1">
                    {languageAnalysis.acceptedExamples.slice(0, 10).map((example, index) => (
                      <Badge key={`${example}-${index}`} variant="default" className="bg-green-500 text-xs">
                        {example}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {languageAnalysis.rejectedExamples.length > 0 && (
                <div className="border-t pt-3">
                  <Label className="mb-2 block text-xs text-muted-foreground">Rejected Examples</Label>
                  <div className="flex flex-wrap gap-1">
                    {languageAnalysis.rejectedExamples.slice(0, 10).map((example, index) => (
                      <Badge key={`${example}-${index}`} variant="destructive" className="text-xs">
                        {example}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Language Recognition</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Analyze what language (set of strings) your automaton recognizes. Add transition labels (a-z, 0-9) and mark final states to define your language.
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>To enable language recognition:</p>
                <ul className="ml-2 list-inside list-disc space-y-1 text-xs">
                  <li>Add transition labels (single characters: a-z, 0-9) in the Build tab</li>
                  <li>Mark at least one state as final (double-click state → toggle "Final State")</li>
                  <li>Ensure you have at least one initial state</li>
                </ul>
                <p className="mt-2 text-xs">
                  Language recognition works for DFA/NFA automata. Switch to DFA or NFA mode in the Build tab.
                </p>
              </div>
            </CardContent>
          </Card>
        )
      )}
    </TabsContent>
  )
}
