import type { State } from "@/core/domain/types"

export interface ViewPoint {
  x: number
  y: number
}

export interface ViewRect {
  left: number
  top: number
  width: number
  height: number
}

export interface WorldRect {
  x0: number
  y0: number
  x1: number
  y1: number
}

export interface ViewportSize {
  width: number
  height: number
}

export interface ViewState {
  pan: ViewPoint
  scale: number
}

export interface ViewConstraints {
  minScale: number
  maxScale: number
  maxPanX: number
  maxPanY: number
}

export interface FitViewOptions extends ViewConstraints {
  padding?: number
  viewportMargin?: number
}

export function getCenteredCanvasOffset(viewport: ViewportSize, canvas: ViewportSize): ViewPoint {
  return {
    x: viewport.width / 2 - canvas.width / 2,
    y: viewport.height / 2 - canvas.height / 2,
  }
}

export function clampPan(point: ViewPoint, maxPanX: number, maxPanY: number): ViewPoint {
  return {
    x: Math.max(-maxPanX, Math.min(maxPanX, point.x)),
    y: Math.max(-maxPanY, Math.min(maxPanY, point.y)),
  }
}

export function clampCanvasPoint(point: ViewPoint, canvas: ViewportSize, margin = 50): ViewPoint {
  return {
    x: Math.max(margin, Math.min(canvas.width - margin, point.x)),
    y: Math.max(margin, Math.min(canvas.height - margin, point.y)),
  }
}

export function clientToWorldPoint(
  client: ViewPoint,
  rect: ViewRect,
  canvas: ViewportSize,
  pan: ViewPoint,
  scale: number,
): ViewPoint {
  const baseOffset = getCenteredCanvasOffset(rect, canvas)
  return {
    x: (client.x - rect.left - baseOffset.x - pan.x) / scale,
    y: (client.y - rect.top - baseOffset.y - pan.y) / scale,
  }
}

export function getVisibleWorldRect(
  rect: ViewRect,
  canvas: ViewportSize,
  pan: ViewPoint,
  scale: number,
): WorldRect {
  const baseOffset = getCenteredCanvasOffset(rect, canvas)
  return {
    x0: (0 - baseOffset.x - pan.x) / scale,
    y0: (0 - baseOffset.y - pan.y) / scale,
    x1: (rect.width - baseOffset.x - pan.x) / scale,
    y1: (rect.height - baseOffset.y - pan.y) / scale,
  }
}

export function getZoomPanAroundClientPoint(
  client: ViewPoint,
  rect: ViewRect,
  canvas: ViewportSize,
  view: ViewState,
  nextScale: number,
  constraints: Pick<ViewConstraints, "maxPanX" | "maxPanY">,
): ViewPoint {
  const worldBefore = clientToWorldPoint(client, rect, canvas, view.pan, view.scale)
  const baseOffset = getCenteredCanvasOffset(rect, canvas)

  return clampPan(
    {
      x: client.x - rect.left - baseOffset.x - worldBefore.x * nextScale,
      y: client.y - rect.top - baseOffset.y - worldBefore.y * nextScale,
    },
    constraints.maxPanX,
    constraints.maxPanY,
  )
}

export function fitStatesToViewport(
  states: Pick<State, "x" | "y">[],
  rect: ViewRect,
  canvas: ViewportSize,
  options: FitViewOptions,
): ViewState | null {
  if (states.length === 0) {
    return null
  }

  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  for (const state of states) {
    minX = Math.min(minX, state.x)
    maxX = Math.max(maxX, state.x)
    minY = Math.min(minY, state.y)
    maxY = Math.max(maxY, state.y)
  }

  const padding = options.padding ?? 150
  const viewportMargin = options.viewportMargin ?? 0.85
  const paddedMinX = minX - padding
  const paddedMaxX = maxX + padding
  const paddedMinY = minY - padding
  const paddedMaxY = maxY + padding

  const contentWidth = Math.max(1, paddedMaxX - paddedMinX)
  const contentHeight = Math.max(1, paddedMaxY - paddedMinY)
  const scaleX = (rect.width * viewportMargin) / contentWidth
  const scaleY = (rect.height * viewportMargin) / contentHeight
  const scale = Math.max(options.minScale, Math.min(options.maxScale, Math.min(scaleX, scaleY)))

  const centerX = (paddedMinX + paddedMaxX) / 2
  const centerY = (paddedMinY + paddedMaxY) / 2
  const baseOffset = getCenteredCanvasOffset(rect, canvas)

  const pan = clampPan(
    {
      x: rect.width / 2 - baseOffset.x - centerX * scale,
      y: rect.height / 2 - baseOffset.y - centerY * scale,
    },
    options.maxPanX,
    options.maxPanY,
  )

  return { pan, scale }
}