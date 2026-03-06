"use client"

import { ArrowRight, Info, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TabsContent } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import type { AutomatonType, MarkovChain } from "@/core/domain/types"
import { roundProbability } from "@/features/tools/lib/probability"

interface BuildTabProps {
  chain: MarkovChain
  automatonType: AutomatonType
  onAutomatonTypeChange: (value: AutomatonType) => void
  onTransitionProbabilityChange: (transitionId: string, probability: number) => void
  onTransitionLabelChange: (transitionId: string, label: string | undefined, inputElement?: HTMLInputElement) => void
  onDeleteTransition: (transitionId: string) => void
  setTransitionLabelInputRef: (transitionId: string, element: HTMLInputElement | null) => void
}

export function BuildTab({
  chain,
  automatonType,
  onAutomatonTypeChange,
  onTransitionProbabilityChange,
  onTransitionLabelChange,
  onDeleteTransition,
  setTransitionLabelInputRef,
}: BuildTabProps) {
  return (
    <TabsContent value="build" className="mt-3 space-y-3">
      <Card className="border-border/60 bg-background/80">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
            <Info className="h-4 w-4" />
            Build Workflow
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Place</p>
              <p className="mt-1 text-sm font-medium">Click canvas to add states</p>
              <p className="mt-1 text-xs text-muted-foreground">Nodes stay inside the canvas with a 50px safety margin.</p>
            </div>
            <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Connect</p>
              <p className="mt-1 text-sm font-medium">Click one state, then another</p>
              <p className="mt-1 text-xs text-muted-foreground">Use drag and arrow-key nudges to keep diagrams readable.</p>
            </div>
            <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Frame</p>
              <p className="mt-1 text-sm font-medium">Pan, zoom, and fit quickly</p>
              <p className="mt-1 text-xs text-muted-foreground">Pinch or scroll to zoom, then use Fit View to recentre the model.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
            <Badge variant="secondary">Desktop 2000×1500</Badge>
            <Badge variant="secondary">Tablet 1600×1200</Badge>
            <Badge variant="secondary">Mobile 1200×900</Badge>
            <Badge variant="outline">Grammar imports centre automatically</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-background/80">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Automaton Type</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={automatonType} onValueChange={onAutomatonTypeChange}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[9999]" position="popper">
              <SelectItem value="markov">Markov Chain (Probabilistic)</SelectItem>
              <SelectItem value="dfa">DFA (Deterministic Finite Automaton)</SelectItem>
              <SelectItem value="nfa">NFA (Nondeterministic Finite Automaton)</SelectItem>
            </SelectContent>
          </Select>
          <p className="mt-2 text-xs text-muted-foreground">
            {automatonType === "markov" && "Transitions use probabilities. Labels are hidden."}
            {automatonType === "dfa" && "Transitions use character labels (a-z, 0-9). Each state has exactly one transition per character."}
            {automatonType === "nfa" && "Transitions use character labels (a-z, 0-9). States can have multiple transitions with the same label."}
          </p>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-2 px-1">
        <h3 className="text-sm font-medium">Transition Editor</h3>
        <p className="text-xs text-muted-foreground">{chain.transitions.length} transition{chain.transitions.length === 1 ? "" : "s"}</p>
      </div>

      {chain.states.length === 0 ? (
        <Card className="border-dashed border-border/60 bg-background/70 transition-all duration-200">
          <CardContent className="p-4 text-center sm:p-5">
            <div className="text-sm text-muted-foreground">
              <p className="mb-2">No states yet</p>
              <p className="text-xs opacity-75">Click on the canvas to add your first state</p>
            </div>
          </CardContent>
        </Card>
      ) : chain.transitions.length === 0 ? (
        <Card className="border-dashed border-border/60 bg-background/70 transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Transitions</CardTitle>
          </CardHeader>
          <CardContent className="py-4 text-center sm:py-5">
            <div className="text-sm text-muted-foreground">
              <p className="mb-2">No transitions yet</p>
              <p className="text-xs opacity-75">Click a state, then click another to create a transition</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/60 bg-background/80 transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Transitions</CardTitle>
          </CardHeader>
          <CardContent
            className="space-y-2 overflow-y-auto px-3 pb-3 sm:px-6"
            style={{
              maxHeight: `${Math.min(chain.transitions.length * 78 + 16, 520)}px`,
              minHeight: chain.transitions.length > 0 ? "108px" : "auto",
            }}
          >
            {chain.transitions.map((transition) => {
              const fromState = chain.states.find((state) => state.id === transition.from)
              const toState = chain.states.find((state) => state.id === transition.to)

              return (
                <div
                  key={transition.id}
                  className="flex flex-col gap-3 rounded-md border border-border/50 p-3 text-sm transition-colors duration-150 hover:bg-muted/50 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,100px)_auto] sm:items-center sm:gap-3 sm:border-0 sm:p-2"
                >
                  <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                    <TooltipProvider>
                      <Tooltip delayDuration={500}>
                        <TooltipTrigger asChild>
                          <Badge variant="outline" className="flex-1 cursor-default justify-start truncate px-2 py-1 font-mono text-xs">
                            {fromState?.name || "Unknown"}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="z-50 text-xs">
                          {fromState?.name || "Unknown"}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

                    <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />

                    <TooltipProvider>
                      <Tooltip delayDuration={500}>
                        <TooltipTrigger asChild>
                          <Badge variant="outline" className="flex-1 cursor-default justify-start truncate px-2 py-1 font-mono text-xs">
                            {toState?.name || "Unknown"}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="z-50 text-xs">
                          {toState?.name || "Unknown"}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>

                  <div className="flex w-full items-center justify-start gap-2 sm:w-auto">
                    {automatonType === "dfa" || automatonType === "nfa" ? (
                      <Input
                        ref={(element) => setTransitionLabelInputRef(transition.id, element)}
                        type="text"
                        maxLength={1}
                        value={transition.label || ""}
                        onChange={(event) => {
                          const value = event.target.value
                          const inputElement = event.target
                          if (value === "" || /^[a-z0-9]$/i.test(value)) {
                            onTransitionLabelChange(transition.id, value || undefined, inputElement)
                          } else if (value.length > 1) {
                            onTransitionLabelChange(transition.id, value, inputElement)
                            setTimeout(() => {
                              inputElement.focus()
                              const currentValue = transition.label || ""
                              inputElement.setSelectionRange(currentValue.length, currentValue.length)
                            }, 0)
                          }
                        }}
                        onPaste={(event) => {
                          event.preventDefault()
                          const pastedText = event.clipboardData.getData("text")
                          const firstChar = pastedText.charAt(0)
                          const inputElement = event.currentTarget
                          if (/^[a-z0-9]$/i.test(firstChar)) {
                            onTransitionLabelChange(transition.id, firstChar, inputElement)
                            inputElement.value = firstChar
                          } else {
                            onTransitionLabelChange(transition.id, pastedText, inputElement)
                          }
                        }}
                        placeholder="a-z, 0-9"
                        className="h-8 w-full font-mono text-center text-xs font-semibold sm:w-16"
                        title="Single character label (a-z, 0-9)"
                      />
                    ) : (
                      <div className="relative flex w-full shrink-0 justify-start sm:w-auto">
                        <Input
                          type="number"
                          min="0"
                          max="1"
                          step="0.01"
                          value={Number.isFinite(transition.probability) ? transition.probability.toFixed(2) : "0.00"}
                          onChange={(event) => {
                            const parsed = Number.parseFloat(event.target.value)
                            onTransitionProbabilityChange(
                              transition.id,
                              roundProbability(Number.isFinite(parsed) ? parsed : 0),
                            )
                          }}
                          className="h-8 w-full border-border/60 pl-2 pr-1 text-left font-mono text-xs transition-all duration-150 [appearance:textfield] focus:ring-2 focus:ring-primary/50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none sm:w-[4.5rem]"
                        />
                        <div className="absolute right-0 top-0 bottom-0 flex flex-col border-l border-border/60">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              const newValue = Math.min(1, (transition.probability || 0) + 0.01)
                              onTransitionProbabilityChange(transition.id, roundProbability(newValue))
                            }}
                            className="flex-1 cursor-pointer px-1 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
                            aria-label="Increase probability"
                          >
                            <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              const newValue = Math.max(0, (transition.probability || 0) - 0.01)
                              onTransitionProbabilityChange(transition.id, roundProbability(newValue))
                            }}
                            className="flex-1 cursor-pointer border-t border-border/60 px-1 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
                            aria-label="Decrease probability"
                          >
                            <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex w-full items-center justify-start border-t border-border/50 pt-2 sm:w-auto sm:justify-end sm:border-0 sm:pt-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteTransition(transition.id)}
                      className="h-8 w-8 shrink-0 cursor-pointer transition-all duration-150 hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Delete transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}
    </TabsContent>
  )
}