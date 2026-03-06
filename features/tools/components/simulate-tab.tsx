"use client"

import type React from "react"

import { ArrowRight, Check, Pause, Play, RotateCcw, Square, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { TabsContent } from "@/components/ui/tabs"

import { SpeedDial } from "@/features/tools/components/speed-dial"

interface SimulationMetricState {
  stateVisits: Record<string, number>
  transitionUsage: Record<string, number>
  pathHistory: string[]
}

interface StringTestPathStep {
  stateId: string
  char: string | null
  step: number
}

interface TextGenerationStep {
  stateId: string
  char: string | null
}

interface StringTestResult {
  accepted: boolean | null
  path: StringTestPathStep[]
  error: string | null
}

interface SimulateTabProps {
  automatonType: "markov" | "dfa" | "nfa"
  chain: {
    states: Array<{ id: string; name: string }>
  }
  simulationMode: "simulation" | "text"
  setSimulationMode: (mode: "simulation" | "text") => void
  isSimulating: boolean
  isAutoRunning: boolean
  simulationSpeed: number
  setSimulationSpeed: (value: number) => void
  simulationStep: number
  currentState: string | null
  simulationMetrics: SimulationMetricState
  currentPath: StringTestPathStep[]
  pathHistoryLimit: number | "all"
  setPathHistoryLimit: (value: number | "all") => void
  onStartSimulation: () => void
  onStepSimulation: () => void
  onToggleAutoRun: () => void
  onResetSimulation: () => void
  textGenerationLength: number
  setTextGenerationLength: (value: number) => void
  textGenerationMode: "probabilistic" | "deterministic"
  setTextGenerationMode: (value: "probabilistic" | "deterministic") => void
  textGenerationSpeed: number
  setTextGenerationSpeed: (value: number) => void
  isGeneratingText: boolean
  isPausedTextGeneration: boolean
  textGenerationPath: TextGenerationStep[]
  generatedText: string
  highlightedStateId: string | null
  onStartTextGeneration: () => Promise<void>
  onToggleTextGenerationPause: () => void
  onStopTextGeneration: () => void
  testString: string
  isTestingString: boolean
  stringTestResult: StringTestResult | null
  currentChar: string | null
  stringTestSpeed: number
  setStringTestSpeed: (value: number) => void
  onTestStringChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onTestStringFocus: () => void
  onTestStringBlur: (event: React.FocusEvent<HTMLInputElement>) => void
  onTestStringKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void
  testStringInputRef: (element: HTMLInputElement | null) => void
  onTestStringMouseDown: (event: React.MouseEvent<HTMLInputElement>) => void
  onTestStringPointerDown: (event: React.PointerEvent<HTMLInputElement>) => void
  onRunStringTest: () => void
}

export function SimulateTab({
  automatonType,
  chain,
  simulationMode,
  setSimulationMode,
  isSimulating,
  isAutoRunning,
  simulationSpeed,
  setSimulationSpeed,
  simulationStep,
  currentState,
  simulationMetrics,
  currentPath,
  pathHistoryLimit,
  setPathHistoryLimit,
  onStartSimulation,
  onStepSimulation,
  onToggleAutoRun,
  onResetSimulation,
  textGenerationLength,
  setTextGenerationLength,
  textGenerationMode,
  setTextGenerationMode,
  textGenerationSpeed,
  setTextGenerationSpeed,
  isGeneratingText,
  isPausedTextGeneration,
  textGenerationPath,
  generatedText,
  highlightedStateId,
  onStartTextGeneration,
  onToggleTextGenerationPause,
  onStopTextGeneration,
  testString,
  isTestingString,
  stringTestResult,
  currentChar,
  stringTestSpeed,
  setStringTestSpeed,
  onTestStringChange,
  onTestStringFocus,
  onTestStringBlur,
  onTestStringKeyDown,
  testStringInputRef,
  onTestStringMouseDown,
  onTestStringPointerDown,
  onRunStringTest,
}: SimulateTabProps) {
  return (
    <TabsContent value="simulate" className="mt-3 space-y-3">
      {automatonType === "markov" && (
        <div className="space-y-3">
          <Card className="border-border/60 bg-background/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Run Workspace</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Switch between state simulation and text generation without leaving the active model.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  onClick={() => setSimulationMode("simulation")}
                  className={`rounded-xl border px-4 py-3 text-left transition-all duration-200 ${
                    simulationMode === "simulation"
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border/50 bg-muted/30 text-foreground hover:border-border hover:bg-muted/60"
                  }`}
                  title="Simulation Mode"
                >
                  <div className="flex items-center gap-3">
                    <Play className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">Simulation</p>
                      <p className="text-xs text-muted-foreground">Step through state changes and inspect path history.</p>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setSimulationMode("text")}
                  className={`rounded-xl border px-4 py-3 text-left transition-all duration-200 ${
                    simulationMode === "text"
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border/50 bg-muted/30 text-foreground hover:border-border hover:bg-muted/60"
                  }`}
                  title="Text Generation Mode"
                >
                  <div className="flex items-center gap-3">
                    <Square className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">Text Generation</p>
                      <p className="text-xs text-muted-foreground">Produce sequences from the current transition structure.</p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Active mode</p>
                  <p className="mt-1 text-sm font-medium">{simulationMode === "simulation" ? "State simulation" : "Generated output"}</p>
                </div>
                <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">States ready</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">{chain.states.length}</p>
                </div>
                <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Run state</p>
                  <p className="mt-1 text-sm font-medium">
                    {isAutoRunning ? "Auto-run active" : isSimulating ? "Manual stepping" : "Ready to start"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {simulationMode === "simulation" && (
              <Card className="border-border/60 bg-background/80">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Simulation Controls</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Step through the chain manually or automatically. Tracks state visits and transition usage over time. Use this to understand how the chain behaves probabilistically.
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={onStartSimulation} disabled={chain.states.length === 0 || isSimulating} size="sm" className="flex-1 transition-all duration-150 sm:flex-initial">
                      <Play className="mr-2 h-4 w-4" />
                      Start
                    </Button>
                    <Button onClick={onStepSimulation} disabled={!isSimulating || isAutoRunning} size="sm" className="flex-1 transition-all duration-150 sm:flex-initial">
                      Step
                    </Button>
                    <Button onClick={onToggleAutoRun} disabled={chain.states.length === 0} variant={isAutoRunning ? "default" : "secondary"} size="sm" className="flex-1 transition-all duration-150 sm:flex-initial">
                      {isAutoRunning ? (
                        <>
                          <Pause className="mr-2 h-4 w-4" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-4 w-4" />
                          Auto-Run
                        </>
                      )}
                    </Button>
                    <Button onClick={onResetSimulation} variant="outline" size="sm" className="flex-1 bg-transparent transition-all duration-150 sm:flex-initial">
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Reset
                    </Button>
                  </div>

                  {isSimulating && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-muted-foreground">Speed: {simulationSpeed}ms</Label>
                      </div>
                      <Slider value={[simulationSpeed]} onValueChange={(values) => setSimulationSpeed(values[0])} min={50} max={2000} step={50} className="w-full" />
                    </div>
                  )}

                  {isSimulating && (
                    <div className="space-y-2 border-t pt-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Step:</span>
                        <Badge variant="secondary">{simulationStep}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Current State:</span>
                        <Badge>{chain.states.find((state) => state.id === currentState)?.name || "—"}</Badge>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {simulationMode === "simulation" && isSimulating && Object.keys(simulationMetrics.stateVisits).length > 0 && (
              <Card className="border-border/60 bg-background/80">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="mb-2 block text-xs text-muted-foreground">State Visits</Label>
                    <div className="space-y-1.5">
                      {Object.entries(simulationMetrics.stateVisits)
                        .sort((left, right) => right[1] - left[1])
                        .map(([stateId, count]) => {
                          const state = chain.states.find((candidate) => candidate.id === stateId)
                          const percentage = (((count as number) / (simulationStep + 1)) * 100).toFixed(1)
                          return (
                            <div key={stateId} className="flex items-center gap-2">
                              <span className="w-12 text-sm font-medium">{state?.name}</span>
                              <div className="h-6 flex-1 overflow-hidden rounded-full bg-muted">
                                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${percentage}%` }} />
                              </div>
                              <span className="w-16 text-right text-xs text-muted-foreground">
                                {count as number} ({percentage}%)
                              </span>
                            </div>
                          )
                        })}
                    </div>
                  </div>

                  <div className="border-t pt-2">
                    <div className="mb-2 flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">Recent Path</Label>
                      <Select value={pathHistoryLimit.toString()} onValueChange={(value) => setPathHistoryLimit(value === "all" ? "all" : Number.parseInt(value))}>
                        <SelectTrigger className="h-7 w-24 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">Last 5</SelectItem>
                          <SelectItem value="10">Last 10</SelectItem>
                          <SelectItem value="20">Last 20</SelectItem>
                          <SelectItem value="all">All</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-wrap items-center gap-1 text-xs">
                      {(() => {
                        const pathToDisplay = currentPath.length > 0 ? currentPath.map((step) => step.stateId) : simulationMetrics.pathHistory
                        const limitedPath = pathHistoryLimit === "all" ? pathToDisplay : pathToDisplay.slice(-pathHistoryLimit)
                        return limitedPath.map((stateId, index, path) => {
                          const state = chain.states.find((candidate) => candidate.id === stateId)
                          const isCurrentStep = isSimulating && index === path.length - 1 && currentState === stateId
                          return (
                            <span key={`${stateId}-${index}`} className="flex items-center gap-1">
                              <Badge variant={isCurrentStep ? "default" : "outline"} className={`text-xs ${isCurrentStep ? "animate-pulse" : ""}`}>
                                {state?.name}
                              </Badge>
                              {index < path.length - 1 && <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />}
                            </span>
                          )
                        })
                      })()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {simulationMode === "text" && (
              <Card className="border-border/60 bg-background/80">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Text Generation</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Generate sequences by walking through the chain probabilistically. Shows the pattern of state transitions.
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="text-length" className="text-sm">Length</Label>
                    <Input
                      id="text-length"
                      type="number"
                      min="1"
                      max="100"
                      value={textGenerationLength}
                      onChange={(event) => setTextGenerationLength(Math.max(1, Math.min(100, Number.parseInt(event.target.value) || 1)))}
                      className="w-full"
                      disabled={isGeneratingText}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm">Mode</Label>
                    <Select value={textGenerationMode} onValueChange={setTextGenerationMode} disabled={(automatonType === "markov" && textGenerationMode === "deterministic") || isGeneratingText}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-[9999]" position="popper">
                        <SelectItem value="probabilistic">Probabilistic (Markov)</SelectItem>
                        <SelectItem value="deterministic" disabled={automatonType === "markov"}>
                          Deterministic (DFA) {automatonType === "markov" && "(Requires DFA/NFA mode)"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {automatonType !== "markov" && (
                      <p className="text-xs text-muted-foreground">{automatonType === "dfa" ? "DFA" : "NFA"} mode: Using transition labels</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Animation Speed</Label>
                      <span className="text-xs text-muted-foreground">{textGenerationSpeed}ms</span>
                    </div>
                    <SpeedDial value={textGenerationSpeed} onChange={setTextGenerationSpeed} min={50} max={1000} step={50} />
                  </div>

                  <div className="mt-2 border-t border-border/50 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {!isGeneratingText ? (
                        <Button onClick={onStartTextGeneration} disabled={chain.states.length === 0} size="sm" className="flex-1 transition-all duration-150 sm:flex-initial">
                          <Play className="mr-2 h-4 w-4" />
                          Generate Text
                        </Button>
                      ) : (
                        <>
                          <Button onClick={onToggleTextGenerationPause} variant={isPausedTextGeneration ? "default" : "secondary"} size="sm" className="flex-1 transition-all duration-150 sm:flex-initial">
                            {isPausedTextGeneration ? (
                              <>
                                <Play className="mr-2 h-4 w-4" />
                                Resume
                              </>
                            ) : (
                              <>
                                <Pause className="mr-2 h-4 w-4" />
                                Pause
                              </>
                            )}
                          </Button>
                          <Button onClick={onStopTextGeneration} variant="outline" size="sm" className="flex-1 bg-transparent transition-all duration-150 sm:flex-initial">
                            <Square className="mr-2 h-4 w-4" />
                            Stop
                          </Button>
                        </>
                      )}
                    </div>

                    {(textGenerationPath.length > 0 || generatedText) && (
                      <div className="mt-4 space-y-2 border-t pt-3">
                        <Label className="text-xs text-muted-foreground">Generation Path</Label>
                        {textGenerationPath.length > 0 && (
                          <div className="min-h-[2rem] flex-wrap items-center gap-1 text-xs flex">
                            {textGenerationPath.map((step, index) => {
                              const state = chain.states.find((candidate) => candidate.id === step.stateId)
                              const isCurrentStep = step.stateId === highlightedStateId
                              return (
                                <span key={`${step.stateId}-${index}`} className="flex items-center gap-1">
                                  <Badge variant={isCurrentStep ? "default" : "outline"} className={`text-xs ${isCurrentStep ? "animate-pulse" : ""}`}>
                                    {state?.name}
                                  </Badge>
                                  {index < textGenerationPath.length - 1 && <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />}
                                </span>
                              )
                            })}
                          </div>
                        )}
                        {generatedText && (
                          <>
                            <Label className="text-xs text-muted-foreground">Generated Output</Label>
                            <div className="break-words rounded-md bg-muted p-3 font-mono text-sm">{generatedText}</div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {generatedText.split(" ").length === 1
                                ? "This shows the sequence of states visited. For example, in the poetry analysis, \"Vowel Consonant Vowel\" means the pattern of letter types (vowel→consonant→vowel), not actual letters."
                                : "This shows the sequence of states visited. Each word represents a state in the chain. The pattern shows how states transition probabilistically."}
                            </p>
                          </>
                        )}
                        <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(generatedText)} className="w-full">
                          Copy to Clipboard
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {(automatonType === "dfa" || automatonType === "nfa") && (
        <Card className="border-border/60 bg-background/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">String Acceptance Testing</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Run labelled input through the automaton and inspect each visited state in order.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="test-string" className="text-sm">Test String</Label>
              <div className="flex gap-2">
                <Input
                  id="test-string"
                  ref={testStringInputRef}
                  value={testString}
                  onChange={onTestStringChange}
                  onFocus={onTestStringFocus}
                  onBlur={onTestStringBlur}
                  placeholder="Enter string to test (e.g., 'abab')"
                  disabled={isTestingString}
                  onKeyDown={onTestStringKeyDown}
                  className="flex-1"
                  autoFocus={false}
                  onMouseDown={onTestStringMouseDown}
                  onPointerDown={onTestStringPointerDown}
                />
                <Button onClick={onRunStringTest} disabled={isTestingString || !testString.trim() || chain.states.length === 0} size="sm">
                  {isTestingString ? "Testing..." : "Test"}
                </Button>
              </div>
            </div>

            {((isTestingString && currentPath.length > 0) || (stringTestResult && (currentPath.length > 0 || stringTestResult.path.length > 0))) && (
              <div className="mt-3 space-y-2 border-t pt-3">
                <Label className="text-xs text-muted-foreground">Path Trace</Label>
                <div className="min-h-[2rem] flex-wrap items-center gap-1 text-xs flex">
                  {(currentPath.length > 0 ? currentPath : stringTestResult?.path || []).map((step, index) => {
                    const state = chain.states.find((candidate) => candidate.id === step.stateId)
                    const isCurrentStep = step.stateId === highlightedStateId
                    const path = currentPath.length > 0 ? currentPath : stringTestResult?.path || []
                    return (
                      <span key={`${step.stateId}-${index}`} className="flex items-center gap-1">
                        <Badge variant={isCurrentStep ? "default" : "outline"} className={`text-xs ${isCurrentStep ? "animate-pulse" : ""}`}>
                          {state?.name}
                        </Badge>
                        {index < path.length - 1 && step.char && (
                          <>
                            <span className={`font-medium ${currentChar === step.char ? "animate-pulse text-primary" : "text-muted-foreground"}`}>
                              '{step.char}'
                            </span>
                            <ArrowRight className={`h-3 w-3 shrink-0 ${currentChar === step.char ? "animate-pulse text-primary" : "text-muted-foreground"}`} />
                          </>
                        )}
                      </span>
                    )
                  })}
                  {currentChar && (
                    <span className="ml-1 flex items-center gap-1">
                      <span className="animate-pulse font-bold text-primary">'{currentChar}'</span>
                      <ArrowRight className="h-3 w-3 shrink-0 animate-pulse text-primary" />
                    </span>
                  )}
                </div>
              </div>
            )}

            {stringTestResult && (
              <div className="space-y-3 border-t pt-3">
                <div className="flex items-center gap-2">
                  {stringTestResult.accepted === true && (
                    <>
                      <Check className="h-5 w-5 text-green-500" />
                      <Badge variant="default" className="bg-green-500">ACCEPTED</Badge>
                    </>
                  )}
                  {stringTestResult.accepted === false && (
                    <>
                      <X className="h-5 w-5 text-red-500" />
                      <Badge variant="destructive">REJECTED</Badge>
                    </>
                  )}
                  {stringTestResult.error && <span className="text-sm text-destructive">{stringTestResult.error}</span>}
                </div>
              </div>
            )}

            <div className={`space-y-2 border-t ${(isTestingString && currentPath.length > 0) || (stringTestResult && (currentPath.length > 0 || stringTestResult.path.length > 0)) ? "pt-6" : "pt-3"}`}>
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">Animation Speed</Label>
                <span className="text-xs text-muted-foreground">{stringTestSpeed}ms</span>
              </div>
              <SpeedDial value={stringTestSpeed} onChange={setStringTestSpeed} min={50} max={1000} step={50} />
            </div>
          </CardContent>
        </Card>
      )}
    </TabsContent>
  )
}