"use client"

import type React from "react"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import type { MarkovChain, State } from "@/core/domain/types"
import {
  clampCanvasPoint,
  clampPan,
  clientToWorldPoint,
  fitStatesToViewport,
  getVisibleWorldRect,
  getZoomPanAroundClientPoint,
  type ViewPoint,
} from "@/features/tools/lib/workspace-view"

interface DragPosition extends ViewPoint {
  id: string
}

interface UseToolsCanvasInteractionsOptions {
  chain: MarkovChain
  canvasRef: React.RefObject<HTMLDivElement | null>
  canvasWidth: number
  canvasHeight: number
  minScale: number
  maxScale: number
  maxPanX: number
  maxPanY: number
  dragThreshold: number
  draggingStateId: string | null
  setDraggingStateId: React.Dispatch<React.SetStateAction<string | null>>
  setChain: React.Dispatch<React.SetStateAction<MarkovChain>>
  dragRafRef: React.MutableRefObject<number | null>
  pendingDragPosRef: React.MutableRefObject<DragPosition | null>
  currentDragPosRef: React.MutableRefObject<DragPosition | null>
  didDragRef: React.MutableRefObject<boolean>
  dragStartPosRef: React.MutableRefObject<ViewPoint | null>
  setDragRenderTick: React.Dispatch<React.SetStateAction<number>>
}

export function useToolsCanvasInteractions({
  chain,
  canvasRef,
  canvasWidth,
  canvasHeight,
  minScale,
  maxScale,
  maxPanX,
  maxPanY,
  dragThreshold,
  draggingStateId,
  setDraggingStateId,
  setChain,
  dragRafRef,
  pendingDragPosRef,
  currentDragPosRef,
  didDragRef,
  dragStartPosRef,
  setDragRenderTick,
}: UseToolsCanvasInteractionsOptions) {
  const [isPanning, setIsPanning] = useState(false)
  const [panOffset, setPanOffset] = useState<ViewPoint>({ x: 0, y: 0 })
  const [lastPanPoint, setLastPanPoint] = useState<ViewPoint>({ x: 0, y: 0 })
  const [scale, setScale] = useState(1)
  const [isViewFitted, setIsViewFitted] = useState(false)

  const pointersRef = useRef<Map<number, ViewPoint>>(new Map())
  const pinchRef = useRef<{ mid: ViewPoint; dist: number } | null>(null)
  const rAFRef = useRef<number | null>(null)
  const pendingViewRef = useRef<{ pan?: ViewPoint; scale?: number } | null>(null)

  const scheduleViewUpdate = useCallback((next: { pan?: ViewPoint; scale?: number }) => {
    pendingViewRef.current = { ...pendingViewRef.current, ...next }
    if (rAFRef.current != null) return

    rAFRef.current = requestAnimationFrame(() => {
      const payload = pendingViewRef.current
      pendingViewRef.current = null
      if (rAFRef.current != null) {
        cancelAnimationFrame(rAFRef.current)
        rAFRef.current = null
      }
      if (!payload) return
      if (payload.pan) setPanOffset(payload.pan)
      if (payload.scale != null) setScale(payload.scale)
    })
  }, [])

  useEffect(() => {
    return () => {
      if (rAFRef.current != null) {
        cancelAnimationFrame(rAFRef.current)
      }
      if (dragRafRef.current != null) {
        cancelAnimationFrame(dragRafRef.current)
      }
    }
  }, [dragRafRef])

  useEffect(() => {
    setIsViewFitted(false)
  }, [chain.states.length])

  const getCanvasRect = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect()
    return rect
      ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
      : null
  }, [canvasRef])

  const clientToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = getCanvasRect()
      if (!rect) return { x: 0, y: 0 }

      return clientToWorldPoint(
        { x: clientX, y: clientY },
        rect,
        { width: canvasWidth, height: canvasHeight },
        panOffset,
        scale,
      )
    },
    [canvasHeight, canvasWidth, getCanvasRect, panOffset, scale],
  )

  const zoomToFit = useCallback(() => {
    const rect = getCanvasRect()
    if (!rect) return

    setIsViewFitted(true)
    const nextView = fitStatesToViewport(chain.states, rect, { width: canvasWidth, height: canvasHeight }, {
      minScale,
      maxScale,
      maxPanX,
      maxPanY,
    })

    if (nextView) {
      scheduleViewUpdate(nextView)
    }
  }, [canvasHeight, canvasWidth, chain.states, getCanvasRect, maxPanX, maxPanY, maxScale, minScale, scheduleViewUpdate])

  const resetView = useCallback(() => {
    setIsViewFitted(false)
    scheduleViewUpdate({ pan: { x: 0, y: 0 }, scale: 1 })
  }, [scheduleViewUpdate])

  const toggleFitResetView = useCallback(() => {
    if (isViewFitted) {
      resetView()
      return
    }

    zoomToFit()
  }, [isViewFitted, resetView, zoomToFit])

  const onCanvasPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const clientX = event.clientX ?? (event as never as { touches?: Array<{ clientX: number }> }).touches?.[0]?.clientX ?? 0
      const clientY = event.clientY ?? (event as never as { touches?: Array<{ clientY: number }> }).touches?.[0]?.clientY ?? 0
      const targetElement = event.target as HTMLElement
      const onNode = !!targetElement.closest("[data-node-id]")

      if ((event.button === 1 || (event.button === 0 && !onNode)) && !draggingStateId) {
        event.preventDefault()
        setIsPanning(true)
        setLastPanPoint({ x: clientX, y: clientY })
        ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
      }

      pointersRef.current.set(event.pointerId, { x: clientX, y: clientY })

      if (pointersRef.current.size === 2) {
        const points = Array.from(pointersRef.current.values())
        const midpoint = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 }
        pinchRef.current = {
          mid: midpoint,
          dist: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y),
        }
      }
    },
    [draggingStateId],
  )

  const onCanvasPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const clientX = event.clientX ?? (event as never as { touches?: Array<{ clientX: number }> }).touches?.[0]?.clientX ?? 0
      const clientY = event.clientY ?? (event as never as { touches?: Array<{ clientY: number }> }).touches?.[0]?.clientY ?? 0

      if (pointersRef.current.has(event.pointerId)) {
        pointersRef.current.set(event.pointerId, { x: clientX, y: clientY })
      }

      if (pointersRef.current.size >= 2) {
        const points = Array.from(pointersRef.current.values())
        const [firstPoint, secondPoint] = points
        const midpoint = { x: (firstPoint.x + secondPoint.x) / 2, y: (firstPoint.y + secondPoint.y) / 2 }
        const distance = Math.hypot(firstPoint.x - secondPoint.x, firstPoint.y - secondPoint.y)
        const previousPinch = pinchRef.current || { mid: midpoint, dist: distance }
        const nextScale = Math.max(minScale, Math.min(maxScale, scale * (distance / (previousPinch.dist || distance))))
        const rect = getCanvasRect()

        if (!rect) return

        scheduleViewUpdate({ scale: nextScale })
        scheduleViewUpdate({
          pan: getZoomPanAroundClientPoint(
            midpoint,
            rect,
            { width: canvasWidth, height: canvasHeight },
            { pan: panOffset, scale },
            nextScale,
            { maxPanX, maxPanY },
          ),
        })
        pinchRef.current = { mid: midpoint, dist: distance }
        return
      }

      if (draggingStateId) {
        event.preventDefault()

        if (dragStartPosRef.current) {
          const deltaX = clientX - dragStartPosRef.current.x
          const deltaY = clientY - dragStartPosRef.current.y
          const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

          if (distance > dragThreshold) {
            didDragRef.current = true
            dragStartPosRef.current = null

            const nextPoint = clientToWorld(clientX, clientY)
            pendingDragPosRef.current = { id: draggingStateId, ...nextPoint }
            currentDragPosRef.current = { id: draggingStateId, ...nextPoint }

            if (!dragRafRef.current) {
              dragRafRef.current = requestAnimationFrame(() => {
                setDragRenderTick((tick) => tick + 1)
                dragRafRef.current = null
              })
            }
          }
        } else if (didDragRef.current) {
          const nextPoint = clientToWorld(clientX, clientY)
          pendingDragPosRef.current = { id: draggingStateId, ...nextPoint }
          currentDragPosRef.current = { id: draggingStateId, ...nextPoint }

          if (!dragRafRef.current) {
            dragRafRef.current = requestAnimationFrame(() => {
              setDragRenderTick((tick) => tick + 1)
              dragRafRef.current = null
            })
          }
        }
      } else if (isPanning) {
        event.preventDefault()
        const nextPan = clampPan(
          {
            x: panOffset.x + (clientX - lastPanPoint.x),
            y: panOffset.y + (clientY - lastPanPoint.y),
          },
          maxPanX,
          maxPanY,
        )
        scheduleViewUpdate({ pan: nextPan })
        setLastPanPoint({ x: clientX, y: clientY })
      }
    },
    [
      canvasHeight,
      canvasWidth,
      clientToWorld,
      didDragRef,
      dragRafRef,
      dragStartPosRef,
      dragThreshold,
      draggingStateId,
      getCanvasRect,
      isPanning,
      lastPanPoint,
      maxPanX,
      maxPanY,
      maxScale,
      minScale,
      panOffset,
      pendingDragPosRef,
      currentDragPosRef,
      scale,
      scheduleViewUpdate,
      setDragRenderTick,
    ],
  )

  const onCanvasPointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      pointersRef.current.delete(event.pointerId)
      try {
        ;(event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId)
      } catch {
        // Pointer may already have been released by the browser.
      }

      if (event.button === 1) {
        setIsPanning(false)
      }

      if (draggingStateId && event.button === 0) {
        const finalPosition = currentDragPosRef.current || pendingDragPosRef.current
        if (finalPosition) {
          setChain((previous) => ({
            ...previous,
            states: previous.states.map((state) =>
              state.id === finalPosition.id
                ? { ...state, ...clampCanvasPoint(finalPosition, { width: canvasWidth, height: canvasHeight }) }
                : state,
            ),
          }))
          currentDragPosRef.current = null
          pendingDragPosRef.current = null
        }

        setDraggingStateId(null)
        setTimeout(() => {
          didDragRef.current = false
        }, 0)
      }

      if (pointersRef.current.size < 2) {
        setIsPanning(false)
        pinchRef.current = null
      }
    },
    [canvasHeight, canvasWidth, currentDragPosRef, didDragRef, draggingStateId, pendingDragPosRef, setChain, setDraggingStateId],
  )

  const onCanvasWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      event.preventDefault()
      const nextScale = Math.max(minScale, Math.min(maxScale, scale * Math.exp(-event.deltaY * 0.0015)))
      const rect = getCanvasRect()
      if (!rect) return

      scheduleViewUpdate({ scale: nextScale })
      scheduleViewUpdate({
        pan: getZoomPanAroundClientPoint(
          { x: event.clientX, y: event.clientY },
          rect,
          { width: canvasWidth, height: canvasHeight },
          { pan: panOffset, scale },
          nextScale,
          { maxPanX, maxPanY },
        ),
      })
    },
    [canvasHeight, canvasWidth, getCanvasRect, maxPanX, maxPanY, maxScale, minScale, panOffset, scale, scheduleViewUpdate],
  )

  const getStatePosition = useCallback(
    (state: State) => {
      if (draggingStateId === state.id) {
        if (currentDragPosRef.current?.id === state.id) {
          return { x: currentDragPosRef.current.x, y: currentDragPosRef.current.y }
        }

        if (pendingDragPosRef.current?.id === state.id) {
          return { x: pendingDragPosRef.current.x, y: pendingDragPosRef.current.y }
        }
      }

      return { x: state.x, y: state.y }
    },
    [draggingStateId, currentDragPosRef, pendingDragPosRef],
  )

  const visibleRect = useMemo(() => {
    const rect = getCanvasRect()
    const worldRect = rect
      ? getVisibleWorldRect(rect, { width: canvasWidth, height: canvasHeight }, panOffset, scale)
      : { x0: 0, y0: 0, x1: canvasWidth, y1: canvasHeight }

    return {
      vx0: worldRect.x0 - 200,
      vy0: worldRect.y0 - 200,
      vx1: worldRect.x1 + 200,
      vy1: worldRect.y1 + 200,
    }
  }, [canvasHeight, canvasWidth, getCanvasRect, panOffset, scale])

  const visibleIds = useMemo(
    () =>
      new Set(
        chain.states
          .filter(
            (state) =>
              state.x >= visibleRect.vx0 &&
              state.x <= visibleRect.vx1 &&
              state.y >= visibleRect.vy0 &&
              state.y <= visibleRect.vy1,
          )
          .map((state) => state.id),
      ),
    [chain.states, visibleRect],
  )

  const popoverScale = useMemo(() => Math.max(0.65, Math.min(1, scale)), [scale])
  const popoverSideOffset = useMemo(() => Math.max(6, Math.round(12 * popoverScale)), [popoverScale])

  return {
    clientToWorld,
    getStatePosition,
    isPanning,
    isViewFitted,
    onCanvasPointerDown,
    onCanvasPointerMove,
    onCanvasPointerUp,
    onCanvasWheel,
    panOffset,
    popoverScale,
    popoverSideOffset,
    resetView,
    scale,
    setPanOffset,
    setScale,
    toggleFitResetView,
    visibleIds,
    visibleRect,
    zoomToFit,
  }
}