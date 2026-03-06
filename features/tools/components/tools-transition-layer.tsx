"use client"

import { memo, useMemo } from "react"

import type { MarkovChain, State, Transition } from "@/core/domain/types"

interface ToolsTransitionLayerProps {
  chain: MarkovChain
  visibleIds: Set<string>
  highlightedTransitionId: string | null
  simulationTransitionId: string | null
  currentChar: string | null
  highlightedStateId: string | null
  draggingStateId: string | null
  canvasWidth: number
  canvasHeight: number
  primaryColor: string
  getStatePosition: (state: State) => { x: number; y: number }
}

function getTransitionColor({
  transition,
  highlightedTransitionId,
  simulationTransitionId,
  currentChar,
  highlightedStateId,
  primaryColor,
  fromStateColor,
}: {
  transition: Transition
  highlightedTransitionId: string | null
  simulationTransitionId: string | null
  currentChar: string | null
  highlightedStateId: string | null
  primaryColor: string
  fromStateColor: string
}) {
  const isHighlighted = highlightedTransitionId === transition.id || simulationTransitionId === transition.id
  const isCurrentCharTransition = !!currentChar && transition.label === currentChar && transition.from === highlightedStateId
  const isSimulationTransition = simulationTransitionId === transition.id
  const transitionColor = isCurrentCharTransition ? primaryColor : isHighlighted || isSimulationTransition ? fromStateColor : primaryColor

  return {
    isCurrentCharTransition,
    isHighlighted,
    isSimulationTransition,
    transitionColor,
  }
}

export const ToolsTransitionLayer = memo(function ToolsTransitionLayer({
  chain,
  visibleIds,
  highlightedTransitionId,
  simulationTransitionId,
  currentChar,
  highlightedStateId,
  draggingStateId,
  canvasWidth,
  canvasHeight,
  primaryColor,
  getStatePosition,
}: ToolsTransitionLayerProps) {
  const regularTransitions = useMemo(
    () =>
      chain.transitions
        .filter((transition) => {
          const fromState = chain.states.find((state) => state.id === transition.from)
          const toState = chain.states.find((state) => state.id === transition.to)
          return (visibleIds.has(transition.from) || visibleIds.has(transition.to)) && fromState?.id !== toState?.id
        })
        .map((transition) => {
          const fromState = chain.states.find((state) => state.id === transition.from)
          const toState = chain.states.find((state) => state.id === transition.to)
          if (!fromState || !toState) return null

          const fromPos = getStatePosition(fromState)
          const toPos = getStatePosition(toState)
          const reverseTransition = chain.transitions.find((candidate) => candidate.from === transition.to && candidate.to === transition.from)
          const isBidirectional = !!reverseTransition
          const radius = 32
          const deltaX = toPos.x - fromPos.x
          const deltaY = toPos.y - fromPos.y
          const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY) || 1
          const fromX = fromPos.x + (deltaX / distance) * radius
          const fromY = fromPos.y + (deltaY / distance) * radius
          const toX = toPos.x - (deltaX / distance) * radius
          const toY = toPos.y - (deltaY / distance) * radius
          const fromStateColor = fromState.color || primaryColor
          const colorState = getTransitionColor({
            transition,
            highlightedTransitionId,
            simulationTransitionId,
            currentChar,
            highlightedStateId,
            primaryColor,
            fromStateColor,
          })
          const labelText = transition.label || transition.probability.toFixed(2)
          const labelWidth = labelText.length * 7 + 8
          const labelHeight = 18

          if (isBidirectional) {
            const canonicalFrom = fromState.id < toState.id ? fromState : toState
            const canonicalTo = canonicalFrom.id === fromState.id ? toState : fromState
            const baseDeltaX = canonicalTo.x - canonicalFrom.x
            const baseDeltaY = canonicalTo.y - canonicalFrom.y
            const baseDistance = Math.sqrt(baseDeltaX * baseDeltaX + baseDeltaY * baseDeltaY) || 1
            const perpendicularX = -baseDeltaY / baseDistance
            const perpendicularY = baseDeltaX / baseDistance
            const sign = transition.from === canonicalFrom.id ? 1 : -1
            const midpointX = (fromX + toX) / 2
            const midpointY = (fromY + toY) / 2
            const adjustedFromX = fromX + perpendicularX * 12 * sign
            const adjustedFromY = fromY + perpendicularY * 12 * sign
            const adjustedToX = toX + perpendicularX * 12 * sign
            const adjustedToY = toY + perpendicularY * 12 * sign
            const controlX = midpointX + perpendicularX * 60 * sign
            const controlY = midpointY + perpendicularY * 60 * sign
            const pathData = `M ${adjustedFromX} ${adjustedFromY} Q ${controlX} ${controlY} ${adjustedToX} ${adjustedToY}`

            return {
              key: transition.id,
              geometry: { kind: "curve" as const, pathData },
              label: { x: controlX, y: controlY, text: labelText, width: labelWidth, height: labelHeight },
              colorState,
            }
          }

          return {
            key: transition.id,
            geometry: { kind: "line" as const, fromX, fromY, toX, toY },
            label: { x: (fromX + toX) / 2, y: (fromY + toY) / 2 - 12, text: labelText, width: labelWidth, height: labelHeight },
            colorState,
          }
        })
        .filter(Boolean),
    [
      chain.states,
      chain.transitions,
      currentChar,
      getStatePosition,
      highlightedStateId,
      highlightedTransitionId,
      primaryColor,
      simulationTransitionId,
      visibleIds,
    ],
  )

  const selfLoops = useMemo(
    () =>
      chain.transitions
        .filter((transition) => {
          const fromState = chain.states.find((state) => state.id === transition.from)
          const toState = chain.states.find((state) => state.id === transition.to)
          return (visibleIds.has(transition.from) || visibleIds.has(transition.to)) && fromState?.id === toState?.id
        })
        .map((transition) => {
          const state = chain.states.find((candidate) => candidate.id === transition.from)
          if (!state) return null

          const position = getStatePosition(state)
          const radius = 32
          const loopRadius = 28
          const margin = 80
          const counts = { top: 0, right: 0, bottom: 0, left: 0 }

          for (const candidate of chain.transitions) {
            if (candidate.id === transition.id) continue
            if (candidate.from !== state.id && candidate.to !== state.id) continue
            const otherId = candidate.from === state.id ? candidate.to : candidate.from
            const other = chain.states.find((current) => current.id === otherId)
            if (!other) continue
            const deltaX = other.x - position.x
            const deltaY = other.y - position.y
            if (Math.abs(deltaY) > Math.abs(deltaX)) {
              if (deltaY < 0) counts.top++
              else counts.bottom++
            } else if (deltaX > 0) {
              counts.right++
            } else {
              counts.left++
            }
          }

          let preferred: "top" | "right" | "bottom" | "left" = "top"
          const centerDeltaX = position.x - canvasWidth / 2
          const centerDeltaY = position.y - canvasHeight / 2
          if (Math.abs(centerDeltaY) > Math.abs(centerDeltaX)) preferred = centerDeltaY > 0 ? "bottom" : "top"
          else preferred = centerDeltaX > 0 ? "right" : "left"

          const blocked = new Set<string>()
          if (position.y < margin) blocked.add("top")
          if (position.y > canvasHeight - margin) blocked.add("bottom")
          if (position.x < margin) blocked.add("left")
          if (position.x > canvasWidth - margin) blocked.add("right")

          const order: Array<"top" | "right" | "bottom" | "left"> = [preferred, ...["top", "right", "bottom", "left"].filter((value) => value !== preferred) as Array<"top" | "right" | "bottom" | "left">]
          const orientation = order.filter((value) => !blocked.has(value)).sort((left, right) => counts[left] - counts[right])[0] || preferred

          let pathData = ""
          let labelX = position.x
          let labelY = position.y
          if (orientation === "top") {
            const centerX = position.x
            const centerY = position.y - radius - loopRadius
            pathData = `M ${position.x - radius * 0.7} ${position.y - radius * 0.7} Q ${centerX - loopRadius} ${centerY} ${centerX} ${centerY} Q ${centerX + loopRadius} ${centerY} ${position.x + radius * 0.7} ${position.y - radius * 0.7}`
            labelX = centerX
            labelY = centerY - 8
          } else if (orientation === "bottom") {
            const centerX = position.x
            const centerY = position.y + radius + loopRadius
            pathData = `M ${position.x + radius * 0.7} ${position.y + radius * 0.7} Q ${centerX + loopRadius} ${centerY} ${centerX} ${centerY} Q ${centerX - loopRadius} ${centerY} ${position.x - radius * 0.7} ${position.y + radius * 0.7}`
            labelX = centerX
            labelY = centerY + 16
          } else if (orientation === "right") {
            const centerX = position.x + radius + loopRadius
            const centerY = position.y
            pathData = `M ${position.x + radius * 0.7} ${position.y - radius * 0.7} Q ${centerX} ${centerY - loopRadius} ${centerX} ${centerY} Q ${centerX} ${centerY + loopRadius} ${position.x + radius * 0.7} ${position.y + radius * 0.7}`
            labelX = centerX + 14
            labelY = centerY + 4
          } else {
            const centerX = position.x - radius - loopRadius
            const centerY = position.y
            pathData = `M ${position.x - radius * 0.7} ${position.y + radius * 0.7} Q ${centerX} ${centerY + loopRadius} ${centerX} ${centerY} Q ${centerX} ${centerY - loopRadius} ${position.x - radius * 0.7} ${position.y - radius * 0.7}`
            labelX = centerX - 14
            labelY = centerY + 4
          }

          const labelText = transition.label || transition.probability.toFixed(2)
          const fromStateColor = state.color || primaryColor
          return {
            key: `self-loop-${transition.id}`,
            pathData,
            label: { x: labelX, y: labelY, text: labelText, width: labelText.length * 7 + 8, height: 18 },
            colorState: getTransitionColor({
              transition,
              highlightedTransitionId,
              simulationTransitionId,
              currentChar,
              highlightedStateId,
              primaryColor,
              fromStateColor,
            }),
          }
        })
        .filter(Boolean),
    [
      canvasHeight,
      canvasWidth,
      chain.states,
      chain.transitions,
      currentChar,
      getStatePosition,
      highlightedStateId,
      highlightedTransitionId,
      primaryColor,
      simulationTransitionId,
      visibleIds,
    ],
  )

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none">
      <defs>
        <marker id="arrowhead" markerWidth="6" markerHeight="5" refX="5.5" refY="2.5" orient="auto" markerUnits="strokeWidth">
          <path d="M 0 0 L 6 2.5 L 0 5 Z" className="fill-primary" stroke="none" />
        </marker>
        <filter id="label-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
          <feOffset dx="0" dy="1" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.3" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {regularTransitions.map((entry) => {
        if (!entry) return null
        const emphasized = entry.colorState.isHighlighted || entry.colorState.isCurrentCharTransition || entry.colorState.isSimulationTransition

        return (
          <g key={entry.key} style={{ zIndex: emphasized ? 15 : 1 }}>
            {entry.geometry.kind === "curve" ? (
              <>
                <path d={entry.geometry.pathData} className="stroke-background dark:stroke-foreground/10" strokeWidth="8" fill="none" opacity="0.95" />
                <path
                  d={entry.geometry.pathData}
                  className={emphasized ? "animate-pulse" : ""}
                  stroke={entry.colorState.transitionColor}
                  strokeWidth={emphasized ? "4" : "3"}
                  fill="none"
                  markerEnd="url(#arrowhead)"
                  opacity="1"
                  style={{
                    filter: emphasized ? `drop-shadow(0 0 8px ${entry.colorState.transitionColor})` : undefined,
                    transition: draggingStateId ? "none" : "all 0.05s linear",
                  }}
                />
              </>
            ) : (
              <>
                <line x1={entry.geometry.fromX} y1={entry.geometry.fromY} x2={entry.geometry.toX} y2={entry.geometry.toY} className="stroke-background dark:stroke-foreground/10" strokeWidth="7" opacity="0.95" />
                <line
                  x1={entry.geometry.fromX}
                  y1={entry.geometry.fromY}
                  x2={entry.geometry.toX}
                  y2={entry.geometry.toY}
                  className={emphasized ? "animate-pulse" : ""}
                  stroke={entry.colorState.transitionColor}
                  strokeWidth={emphasized ? "4" : "3"}
                  markerEnd="url(#arrowhead)"
                  opacity="1"
                  style={{
                    filter: emphasized ? `drop-shadow(0 0 8px ${entry.colorState.transitionColor})` : undefined,
                    transition: draggingStateId ? "none" : "all 0.05s linear",
                  }}
                />
              </>
            )}

            <rect
              x={entry.label.x - entry.label.width / 2}
              y={entry.label.y - entry.label.height / 2}
              width={entry.label.width}
              height={entry.label.height}
              rx="4"
              className={`fill-background stroke-border ${emphasized ? "ring-1 ring-primary" : ""}`}
              strokeWidth={emphasized ? "1.5" : "1"}
              filter="url(#label-shadow)"
              style={{
                transition: draggingStateId ? "none" : "all 0.1s linear",
                zIndex: emphasized ? 16 : 2,
              }}
            />
            <text x={entry.label.x} y={entry.label.y + 4} textAnchor="middle" className="text-xs fill-foreground font-semibold select-none">
              {entry.label.text}
            </text>
          </g>
        )
      })}

      {selfLoops.map((entry) => {
        if (!entry) return null
        const emphasized = entry.colorState.isHighlighted || entry.colorState.isCurrentCharTransition || entry.colorState.isSimulationTransition

        return (
          <g key={entry.key} style={{ zIndex: emphasized ? 15 : 10 }}>
            <path d={entry.pathData} className="stroke-background dark:stroke-foreground/10" strokeWidth="8" fill="none" opacity="0.95" />
            <path
              d={entry.pathData}
              className={emphasized ? "animate-pulse" : ""}
              stroke={entry.colorState.transitionColor}
              strokeWidth={emphasized ? "4" : "3"}
              fill="none"
              markerEnd="url(#arrowhead)"
              opacity="1"
              style={{
                filter: emphasized ? `drop-shadow(0 0 8px ${entry.colorState.transitionColor})` : undefined,
                transition: draggingStateId ? "none" : "all 0.05s linear",
              }}
            />
            <rect
              x={entry.label.x - entry.label.width / 2}
              y={entry.label.y - entry.label.height / 2}
              width={entry.label.width}
              height={entry.label.height}
              rx="4"
              className={`fill-background stroke-border ${emphasized ? "ring-1 ring-primary" : ""}`}
              strokeWidth={emphasized ? "1.5" : "1"}
              filter="url(#label-shadow)"
              style={{
                transition: draggingStateId ? "none" : "all 0.1s linear",
                zIndex: emphasized ? 16 : 2,
              }}
            />
            <text x={entry.label.x} y={entry.label.y + 4} textAnchor="middle" className="text-xs fill-foreground font-semibold select-none">
              {entry.label.text}
            </text>
          </g>
        )
      })}
    </svg>
  )
})