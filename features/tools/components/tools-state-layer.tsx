"use client"

import type React from "react"

import { memo, useCallback, useMemo, useState } from "react"

import * as Popover from "@radix-ui/react-popover"
import { Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { MarkovChain, State } from "@/core/domain/types"
import type { ThemeColors } from "@/features/tools/lib/colors"
import { generateStateColor } from "@/features/tools/lib/colors"
import { clampCanvasPoint } from "@/features/tools/lib/workspace-view"

interface ToolsStateLayerProps {
  chain: MarkovChain
  visibleIds: Set<string>
  selectedState: string | null
  currentState: string | null
  highlightedStateId: string | null
  draggingStateId: string | null
  openPopovers: Record<string, boolean>
  canvasWidth: number
  canvasHeight: number
  popoverScale: number
  popoverSideOffset: number
  themeColors: ThemeColors
  setOpenPopovers: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  setChain: React.Dispatch<React.SetStateAction<MarkovChain>>
  setSelectedState: React.Dispatch<React.SetStateAction<string | null>>
  setDraggingStateId: React.Dispatch<React.SetStateAction<string | null>>
  dragStartPosRef: React.MutableRefObject<{ x: number; y: number } | null>
  pendingDragPosRef: React.MutableRefObject<{ id: string; x: number; y: number } | null>
  currentDragPosRef: React.MutableRefObject<{ id: string; x: number; y: number } | null>
  didDragRef: React.MutableRefObject<boolean>
  addTransition: (fromId: string, toId: string) => void
  deleteState: (stateId: string) => void
  getStatePosition: (state: State) => { x: number; y: number }
  stopPanning: () => void
}

const StateNode = memo(function StateNode({
  state,
  chain,
  isSelected,
  isCurrent,
  isHighlighted,
  isDragging,
  isPopoverOpen,
  canvasWidth,
  canvasHeight,
  popoverScale,
  popoverSideOffset,
  themeColors,
  setChain,
  setOpenPopovers,
  setSelectedState,
  setDraggingStateId,
  dragStartPosRef,
  pendingDragPosRef,
  currentDragPosRef,
  didDragRef,
  addTransition,
  deleteState,
  getStatePosition,
  stopPanning,
}: {
  state: State
  chain: MarkovChain
  isSelected: boolean
  isCurrent: boolean
  isHighlighted: boolean
  isDragging: boolean
  isPopoverOpen: boolean
  canvasWidth: number
  canvasHeight: number
  popoverScale: number
  popoverSideOffset: number
  themeColors: ThemeColors
  setChain: React.Dispatch<React.SetStateAction<MarkovChain>>
  setOpenPopovers: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  setSelectedState: React.Dispatch<React.SetStateAction<string | null>>
  setDraggingStateId: React.Dispatch<React.SetStateAction<string | null>>
  dragStartPosRef: React.MutableRefObject<{ x: number; y: number } | null>
  pendingDragPosRef: React.MutableRefObject<{ id: string; x: number; y: number } | null>
  currentDragPosRef: React.MutableRefObject<{ id: string; x: number; y: number } | null>
  didDragRef: React.MutableRefObject<boolean>
  addTransition: (fromId: string, toId: string) => void
  deleteState: (stateId: string) => void
  getStatePosition: (state: State) => { x: number; y: number }
  stopPanning: () => void
}) {
  const [editingName, setEditingName] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const position = getStatePosition(state)

  const incomingTransitions = useMemo(() => chain.transitions.filter((transition) => transition.to === state.id), [chain.transitions, state.id])
  const outgoingTransitions = useMemo(() => chain.transitions.filter((transition) => transition.from === state.id), [chain.transitions, state.id])

  const closeEditor = useCallback(() => {
    setIsEditing(false)
    setEditingName("")
  }, [])

  const commitName = useCallback(() => {
    const trimmed = editingName.trim()
    if (trimmed) {
      setChain((previous) => ({
        ...previous,
        states: previous.states.map((candidate) => (candidate.id === state.id ? { ...candidate, name: trimmed } : candidate)),
      }))
    }
    closeEditor()
  }, [closeEditor, editingName, setChain, state.id])

  return (
    <Popover.Root key={state.id} open={isPopoverOpen} onOpenChange={(open) => setOpenPopovers((previous) => ({ ...previous, [state.id]: open }))}>
      <Popover.Trigger asChild>
        <div
          data-node-id={state.id}
          className={`absolute w-16 h-16 rounded-full border-2 flex items-center justify-center text-sm font-medium cursor-pointer transition-all duration-300 transform -translate-x-8 -translate-y-8 select-none ${
            isSelected ? "ring-2 ring-primary ring-offset-2 z-10" : ""
          } ${isCurrent && !isHighlighted ? "ring-2 ring-accent ring-offset-2 scale-110 z-10" : ""} ${
            isHighlighted || (isCurrent && isHighlighted) ? "ring-4 ring-primary ring-offset-4 scale-110 animate-pulse z-20" : ""
          } ${isDragging ? "transition-none z-30" : ""} ${state.isFinal ? "border-4" : ""}`}
          style={{
            left: position.x,
            top: position.y,
            backgroundColor: isHighlighted || isCurrent ? `${state.color}60` : `${state.color}20`,
            borderColor: isHighlighted || isCurrent ? state.color : state.color,
            color: state.color,
            willChange: isDragging ? "transform" : "auto",
            boxShadow: isHighlighted || isCurrent ? `0 0 20px ${state.color}CC, 0 0 0 2px ${state.color}60` : state.isInitial ? `0 0 0 3px ${state.color}40` : undefined,
            transition: isDragging ? "none" : "all 0.05s linear",
            touchAction: "none",
            WebkitTouchCallout: "none",
            WebkitUserSelect: "none",
            userSelect: "none",
            zIndex: isHighlighted ? 20 : isCurrent ? 10 : isSelected ? 5 : 1,
          }}
          onPointerDown={(event) => {
            if (event.button !== 0 && event.pointerType !== "touch") return
            event.stopPropagation()
            event.preventDefault()
            didDragRef.current = false
            stopPanning()
            setDraggingStateId(state.id)
            dragStartPosRef.current = { x: event.clientX, y: event.clientY }
            ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
          }}
          onPointerUp={(event) => {
            event.stopPropagation()
            try {
              ;(event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId)
            } catch {
              // Pointer may already be released.
            }

            if (isDragging && didDragRef.current) {
              const finalPosition = currentDragPosRef.current || pendingDragPosRef.current
              if (finalPosition) {
                const clampedPoint = clampCanvasPoint(finalPosition, { width: canvasWidth, height: canvasHeight })
                setChain((previous) => ({
                  ...previous,
                  states: previous.states.map((candidate) =>
                    candidate.id === finalPosition.id ? { ...candidate, x: clampedPoint.x, y: clampedPoint.y } : candidate,
                  ),
                }))
              }
            }

            if (isDragging) {
              currentDragPosRef.current = null
              pendingDragPosRef.current = null
              setDraggingStateId(null)
              dragStartPosRef.current = null
              setTimeout(() => {
                didDragRef.current = false
              }, 0)
            }
          }}
          onClick={(event) => {
            event.stopPropagation()
            if (didDragRef.current) {
              event.preventDefault()
              return
            }
            setSelectedState((previous) => {
              if (previous && previous !== state.id) {
                addTransition(previous, state.id)
                return null
              }
              if (previous === state.id) {
                addTransition(previous, state.id)
                return null
              }
              return state.id
            })
          }}
        >
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <div className="relative w-full h-full flex items-center justify-center">
                {state.isInitial && (
                  <div className="absolute -left-8 top-1/2 -translate-y-1/2" style={{ color: state.color }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>
                )}
                <span className="z-10 font-semibold max-w-[75%] truncate px-1">{state.name}</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-card/95 backdrop-blur-sm border-border/60 shadow-xl max-w-[280px] z-[9999] pointer-events-auto" sideOffset={16}>
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-sm border-b border-border/40 pb-1.5 mb-2">{state.name}</div>
                {incomingTransitions.length > 0 ? (
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Incoming ({incomingTransitions.length})</div>
                    <div className="space-y-0.5">
                      {incomingTransitions.map((transition) => {
                        const fromState = chain.states.find((candidate) => candidate.id === transition.from)
                        return (
                          <div key={transition.id} className="text-[11px] flex items-center gap-1.5 text-foreground/80">
                            <span className="font-medium">{fromState?.name || "Unknown"}</span>
                            <span className="text-muted-foreground">→</span>
                            <span className="text-muted-foreground">{(transition.probability * 100).toFixed(1)}%</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-muted-foreground/50 italic">No incoming</div>
                )}
                {outgoingTransitions.length > 0 ? (
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Outgoing ({outgoingTransitions.length})</div>
                    <div className="space-y-0.5">
                      {outgoingTransitions.map((transition) => {
                        const toState = chain.states.find((candidate) => candidate.id === transition.to)
                        return (
                          <div key={transition.id} className="text-[11px] flex items-center gap-1.5 text-foreground/80">
                            <span className="text-muted-foreground">→</span>
                            <span className="font-medium">{toState?.name || "Unknown"}</span>
                            <span className="text-muted-foreground">{(transition.probability * 100).toFixed(1)}%</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-muted-foreground/50 italic">No outgoing</div>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        </div>
      </Popover.Trigger>
      <Popover.Content
        side="top"
        sideOffset={popoverSideOffset}
        className="z-50 rounded-lg border bg-card p-3 shadow-md w-auto min-w-[220px] max-w-[90vw] md:max-w-[360px] max-h-[70vh] overflow-auto"
        style={{ transform: `scale(${popoverScale})`, transformOrigin: "center bottom" }}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2">
              {isEditing ? (
                <Input
                  value={editingName}
                  onChange={(event) => setEditingName(event.target.value)}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") commitName()
                    else if (event.key === "Escape") closeEditor()
                  }}
                  onBlur={commitName}
                  autoFocus
                  className="h-8"
                />
              ) : (
                <>
                  <span className="font-medium">{state.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={(event) => {
                      event.stopPropagation()
                      setEditingName(state.name)
                      setIsEditing(true)
                    }}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                </>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={(event) => {
                event.stopPropagation()
                event.preventDefault()
                deleteState(state.id)
              }}
              onPointerDown={(event) => {
                event.stopPropagation()
                event.preventDefault()
              }}
              className="h-8 w-8 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <label className="flex items-center gap-2 cursor-pointer" onClick={(event) => event.stopPropagation()}>
              <input
                type="checkbox"
                checked={state.isInitial || false}
                onChange={(event) => {
                  event.stopPropagation()
                  setChain((previous) => {
                    const isInitial = event.target.checked
                    const regularStateCount = previous.states.filter((candidate) => !candidate.isInitial && !candidate.isFinal && candidate.id !== state.id).length
                    return {
                      ...previous,
                      states: previous.states.map((candidate) =>
                        candidate.id === state.id
                          ? {
                              ...candidate,
                              isInitial,
                              isFinal: isInitial ? false : candidate.isFinal,
                              color: generateStateColor(regularStateCount, isInitial, !!(candidate.isFinal && !isInitial), themeColors),
                            }
                          : candidate,
                      ),
                    }
                  })
                }}
                onPointerDown={(event) => event.stopPropagation()}
                className="w-4 h-4 rounded border-border accent-primary cursor-pointer"
              />
              <span className="text-xs font-medium">Initial State</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer" onClick={(event) => event.stopPropagation()}>
              <input
                type="checkbox"
                checked={state.isFinal || false}
                onChange={(event) => {
                  event.stopPropagation()
                  setChain((previous) => {
                    const isFinal = event.target.checked
                    const regularStateCount = previous.states.filter((candidate) => !candidate.isInitial && !candidate.isFinal && candidate.id !== state.id).length
                    return {
                      ...previous,
                      states: previous.states.map((candidate) =>
                        candidate.id === state.id
                          ? {
                              ...candidate,
                              isFinal,
                              isInitial: isFinal ? false : candidate.isInitial,
                              color: generateStateColor(regularStateCount, !!(candidate.isInitial && !isFinal), !!isFinal, themeColors),
                            }
                          : candidate,
                      ),
                    }
                  })
                }}
                onPointerDown={(event) => event.stopPropagation()}
                className="w-4 h-4 rounded border-border accent-primary cursor-pointer"
              />
              <span className="text-xs font-medium">Final State</span>
            </label>
          </div>

          <div className="space-y-3 pt-2 border-t">
            <Label className="text-xs font-medium text-muted-foreground">Outgoing Probabilities</Label>
            {outgoingTransitions.length === 0 ? (
              <div className="text-center py-3 text-muted-foreground text-xs">No outgoing transitions</div>
            ) : (
              outgoingTransitions.map((transition) => {
                const toState = chain.states.find((candidate) => candidate.id === transition.to)
                return (
                  <div key={transition.id} className="flex items-center gap-2 text-xs">
                    <span className="w-16 font-medium">{toState?.name || "Unknown"}</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary transition-all duration-300" style={{ width: `${transition.probability * 100}%` }} />
                    </div>
                    <span className="w-12 text-right text-muted-foreground">{(transition.probability * 100).toFixed(1)}%</span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </Popover.Content>
    </Popover.Root>
  )
})

export const ToolsStateLayer = memo(function ToolsStateLayer({
  chain,
  visibleIds,
  selectedState,
  currentState,
  highlightedStateId,
  draggingStateId,
  openPopovers,
  canvasWidth,
  canvasHeight,
  popoverScale,
  popoverSideOffset,
  themeColors,
  setOpenPopovers,
  setChain,
  setSelectedState,
  setDraggingStateId,
  dragStartPosRef,
  pendingDragPosRef,
  currentDragPosRef,
  didDragRef,
  addTransition,
  deleteState,
  getStatePosition,
  stopPanning,
}: ToolsStateLayerProps) {
  const visibleStates = useMemo(() => chain.states.filter((state) => visibleIds.has(state.id)), [chain.states, visibleIds])

  return (
    <>
      {visibleStates.map((state) => (
        <StateNode
          key={state.id}
          state={state}
          chain={chain}
          isSelected={selectedState === state.id}
          isCurrent={currentState === state.id}
          isHighlighted={highlightedStateId === state.id}
          isDragging={draggingStateId === state.id}
          isPopoverOpen={!!openPopovers[state.id]}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          popoverScale={popoverScale}
          popoverSideOffset={popoverSideOffset}
          themeColors={themeColors}
          setChain={setChain}
          setOpenPopovers={setOpenPopovers}
          setSelectedState={setSelectedState}
          setDraggingStateId={setDraggingStateId}
          dragStartPosRef={dragStartPosRef}
          pendingDragPosRef={pendingDragPosRef}
          currentDragPosRef={currentDragPosRef}
          didDragRef={didDragRef}
          addTransition={addTransition}
          deleteState={deleteState}
          getStatePosition={getStatePosition}
          stopPanning={stopPanning}
        />
      ))}
    </>
  )
})